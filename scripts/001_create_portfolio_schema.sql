-- Portfolio CMS Database Schema
-- This script creates all tables needed for the portfolio admin dashboard

-- Site Settings Table
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name TEXT NOT NULL DEFAULT 'VOID',
  site_tagline TEXT DEFAULT 'Digital Architect',
  logo_text TEXT DEFAULT 'VOID',
  primary_color TEXT DEFAULT '#ffffff',
  accent_color TEXT DEFAULT '#888888',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Hero Content Table
CREATE TABLE IF NOT EXISTS hero_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL DEFAULT 'VOID',
  subtitle TEXT DEFAULT 'Digital Architect & Creative Developer',
  description TEXT DEFAULT 'Crafting digital experiences that exist in the space between minimalism and complexity.',
  cta_text TEXT DEFAULT 'Explore Work',
  cta_link TEXT DEFAULT '#works',
  scroll_text TEXT DEFAULT 'Scroll to explore',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- About Content Table
CREATE TABLE IF NOT EXISTS about_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_title TEXT DEFAULT 'About',
  main_heading TEXT DEFAULT 'Building digital experiences that challenge conventions',
  bio_text TEXT DEFAULT 'With over a decade of experience in digital design and development, I specialize in creating immersive web experiences that push the boundaries of what''s possible in the browser.',
  approach_title TEXT DEFAULT 'My Approach',
  approach_text TEXT DEFAULT 'I believe in the power of restraint. Every element serves a purpose. Every interaction tells a story. The void isn''t empty—it''s potential.',
  experience_years TEXT DEFAULT '10+',
  experience_label TEXT DEFAULT 'Years Experience',
  projects_count TEXT DEFAULT '150+',
  projects_label TEXT DEFAULT 'Projects Delivered',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- About Statements Table (for the rotating statements)
CREATE TABLE IF NOT EXISTS about_statements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  statement_text TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects Table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  project_url TEXT,
  year TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Project Tags Table
CREATE TABLE IF NOT EXISTS project_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  tag_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tech Items Table (for the marquee)
CREATE TABLE IF NOT EXISTS tech_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  icon_name TEXT, -- For lucide icon names
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Footer Content Table
CREATE TABLE IF NOT EXISTS footer_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tagline TEXT DEFAULT 'Creating digital experiences that exist in the void between imagination and reality.',
  email TEXT DEFAULT 'hello@void.studio',
  copyright_text TEXT DEFAULT 'All rights reserved.',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Social Links Table
CREATE TABLE IF NOT EXISTS social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL,
  url TEXT NOT NULL,
  icon_name TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Navigation Links Table
CREATE TABLE IF NOT EXISTS nav_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  href TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE hero_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE about_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE about_statements ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE tech_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE footer_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE nav_links ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Allow public read access for all content tables
CREATE POLICY "Allow public read access" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON hero_content FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON about_content FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON about_statements FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON projects FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON project_tags FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON tech_items FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON footer_content FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON social_links FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON nav_links FOR SELECT USING (true);

-- RLS Policies: Allow authenticated users full access (admin)
CREATE POLICY "Allow authenticated full access" ON site_settings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated full access" ON hero_content FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated full access" ON about_content FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated full access" ON about_statements FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated full access" ON projects FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated full access" ON project_tags FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated full access" ON tech_items FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated full access" ON footer_content FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated full access" ON social_links FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated full access" ON nav_links FOR ALL USING (auth.role() = 'authenticated');

-- Insert default data
INSERT INTO site_settings (site_name, site_tagline, logo_text) VALUES ('VOID', 'Digital Architect', 'VOID');

INSERT INTO hero_content (title, subtitle, description, cta_text, cta_link, scroll_text) VALUES (
  'VOID',
  'Digital Architect & Creative Developer',
  'Crafting digital experiences that exist in the space between minimalism and complexity.',
  'Explore Work',
  '#works',
  'Scroll to explore'
);

INSERT INTO about_content (
  section_title, main_heading, bio_text, approach_title, approach_text,
  experience_years, experience_label, projects_count, projects_label
) VALUES (
  'About',
  'Building digital experiences that challenge conventions',
  'With over a decade of experience in digital design and development, I specialize in creating immersive web experiences that push the boundaries of what''s possible in the browser.',
  'My Approach',
  'I believe in the power of restraint. Every element serves a purpose. Every interaction tells a story. The void isn''t empty—it''s potential.',
  '10+',
  'Years Experience',
  '150+',
  'Projects Delivered'
);

INSERT INTO about_statements (statement_text, display_order) VALUES
  ('Design is not just what it looks like. Design is how it works.', 1),
  ('Simplicity is the ultimate sophistication.', 2),
  ('The details are not the details. They make the design.', 3),
  ('Less, but better.', 4);

INSERT INTO projects (title, category, description, image_url, year, display_order, is_featured) VALUES
  ('Neural Interface', 'Web Development', 'An AI-powered web application exploring the boundaries of human-machine interaction.', '/abstract-neural-network-visualization-dark-theme.jpg', '2024', 1, true),
  ('Void Dashboard', 'UI/UX Design', 'Minimalist analytics dashboard designed for maximum information density with zero visual noise.', '/futuristic-data-dashboard-dark-minimal.jpg', '2024', 2, true),
  ('Memory Palace', 'Creative Development', 'An experimental 3D web experience for spatial memory organization.', '/abstract-memory-storage-visualization.jpg', '2023', 3, true),
  ('Sonic Void', 'Audio Visualization', 'Real-time audio visualization system using WebGL and custom shaders.', '/sound-wave-visualization-dark-theme.jpg', '2023', 4, true);

INSERT INTO tech_items (name, icon_name, display_order) VALUES
  ('React', 'code', 1),
  ('Next.js', 'layers', 2),
  ('TypeScript', 'file-code', 3),
  ('Node.js', 'server', 4),
  ('Three.js', 'box', 5),
  ('WebGL', 'monitor', 6),
  ('Figma', 'figma', 7),
  ('Framer', 'frame', 8),
  ('Tailwind', 'palette', 9),
  ('PostgreSQL', 'database', 10);

INSERT INTO footer_content (tagline, email, copyright_text) VALUES (
  'Creating digital experiences that exist in the void between imagination and reality.',
  'hello@void.studio',
  'All rights reserved.'
);

INSERT INTO social_links (platform, url, icon_name, display_order) VALUES
  ('Twitter', 'https://twitter.com', 'twitter', 1),
  ('GitHub', 'https://github.com', 'github', 2),
  ('LinkedIn', 'https://linkedin.com', 'linkedin', 3),
  ('Instagram', 'https://instagram.com', 'instagram', 4);

INSERT INTO nav_links (label, href, display_order) VALUES
  ('Works', '#works', 1),
  ('About', '#about', 2),
  ('Contact', '#contact', 3);
