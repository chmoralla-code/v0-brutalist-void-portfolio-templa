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

-- Create site settings table (global editable website content/settings)
CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS policies (Row Level Security)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE statements ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow public read access
CREATE POLICY "Allow public read on projects" ON projects
  FOR SELECT USING (true);

CREATE POLICY "Allow public read on statements" ON statements
  FOR SELECT USING (true);

CREATE POLICY "Allow public read on site_settings" ON site_settings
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

INSERT INTO site_settings (id, data) VALUES
  (
    'main',
    '{
      "navbar": {
        "brandText": "PORTFOLIO",
        "statusText": "AVAILABLE FOR WORK",
        "links": [
          {"label": "About", "href": "#about"},
          {"label": "Works", "href": "#works"},
          {"label": "Contact", "href": "#contact"}
        ]
      },
      "hero": {
        "topSectionLabel": "01 — DISCIPLINE",
        "topTitleLine1": "SYSTEM",
        "topTitleLine2": "ARCHITECT",
        "centerButtonText": "Initialize",
        "bottomSectionLabel": "02 — CRAFT",
        "bottomTitleLine1": "INTERFACE",
        "bottomTitleLine2": "DESIGNER",
        "scrollLabel": "Scroll"
      },
      "about": {
        "sectionLabel": "03 — PHILOSOPHY",
        "heading": "Stream of Consciousness"
      },
      "works": {
        "sectionLabel": "04 — SELECTED WORKS",
        "heading": "The Distortion Gallery"
      },
      "tech": {
        "sectionLabel": "05 — TECHNICAL ARSENAL",
        "primaryItems": [
          "NEXT.JS","REACT","TYPESCRIPT","PYTHON","PYTORCH","LATENCY",
          "INTUITION","OPENAI","EMPATHY","WEBGL","NODE.JS","PRECISION"
        ],
        "secondaryItems": [
          "ARCHITECTURE","SYSTEMS","INTERFACES","ALGORITHMS","EMERGENCE","COGNITION",
          "SYNTHESIS","VELOCITY","ENTROPY","FLUX","AXIOM","TENSOR"
        ]
      },
      "footer": {
        "ctaPrefix": "Let''s",
        "ctaAccent": "Collaborate",
        "email": "hello@example.com",
        "socialLinks": [
          {"label": "LinkedIn", "href": "#"},
          {"label": "GitHub", "href": "#"},
          {"label": "Twitter", "href": "#"}
        ],
        "localTimeLabel": "LOCAL TIME",
        "copyrightPrefix": "©"
      }
    }'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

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

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON site_settings;
CREATE TRIGGER trg_site_settings_updated_at
BEFORE UPDATE ON site_settings
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
