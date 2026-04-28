-- Create projects table
-- Ensure uuid generator extension is available
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  image TEXT,
  year TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create statements table (for about section)
CREATE TABLE IF NOT EXISTS statements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  statement TEXT NOT NULL,
  "order" INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS policies (Row Level Security)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE statements ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow public read access
CREATE POLICY "Allow public read on projects" ON projects
  FOR SELECT USING (true);

CREATE POLICY "Allow public read on statements" ON statements
  FOR SELECT USING (true);

-- Insert default data
INSERT INTO projects (title, tags, image, year) VALUES
  ('Neural Interface', ARRAY['Next.js', 'OpenAI', 'WebGL'], '/abstract-neural-network-visualization-dark-theme.jpg', '2024'),
  ('Quantum Dashboard', ARRAY['React', 'D3.js', 'Python'], '/futuristic-data-dashboard-dark-minimal.jpg', '2024'),
  ('Synthetic Memory', ARRAY['TypeScript', 'LangChain', 'Vector DB'], '/abstract-memory-storage-visualization.jpg', '2023'),
  ('Echo Protocol', ARRAY['Rust', 'WebAssembly', 'Audio'], '/sound-wave-visualization-dark-theme.jpg', '2023')
ON CONFLICT DO NOTHING;

INSERT INTO statements (statement, "order") VALUES
  ('I build products that think alongside humans.', 1),
  ('Design systems that adapt and evolve.', 2),
  ('Interfaces should feel inevitable.', 3),
  ('Every interaction is a conversation.', 4),
  ('Code is just crystallized thought.', 5)
ON CONFLICT DO NOTHING;

-- Trigger to update `updated_at` timestamp on row change
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_projects_updated_at ON projects;
CREATE TRIGGER trg_projects_updated_at
BEFORE UPDATE ON projects
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_statements_updated_at ON statements;
CREATE TRIGGER trg_statements_updated_at
BEFORE UPDATE ON statements
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
