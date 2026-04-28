import { createClient } from '@/lib/supabase/server'

export async function getHeroContent() {
  const supabase = await createClient()
  const { data } = await supabase.from('hero_content').select('*').single()
  return data
}

export async function getAboutContent() {
  const supabase = await createClient()
  const [contentRes, statementsRes] = await Promise.all([
    supabase.from('about_content').select('*').single(),
    supabase.from('about_statements').select('*').eq('is_active', true).order('display_order'),
  ])
  return {
    content: contentRes.data,
    statements: statementsRes.data || [],
  }
}

export async function getProjects() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('is_active', true)
    .order('display_order')
  return data || []
}

export async function getTechItems() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('tech_items')
    .select('*')
    .eq('is_active', true)
    .order('display_order')
  return data || []
}

export async function getFooterContent() {
  const supabase = await createClient()
  const [contentRes, linksRes] = await Promise.all([
    supabase.from('footer_content').select('*').single(),
    supabase.from('social_links').select('*').eq('is_active', true).order('display_order'),
  ])
  return {
    content: contentRes.data,
    socialLinks: linksRes.data || [],
  }
}

export async function getNavLinks() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('nav_links')
    .select('*')
    .eq('is_active', true)
    .order('display_order')
  return data || []
}

export async function getSiteSettings() {
  const supabase = await createClient()
  const { data } = await supabase.from('site_settings').select('*').single()
  return data
}
