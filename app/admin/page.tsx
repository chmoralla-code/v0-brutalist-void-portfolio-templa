import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Layout, User, Briefcase, Code, FileText, Link as LinkIcon, Settings } from 'lucide-react'

const sections = [
  { href: '/admin/hero', label: 'Hero Section', icon: Layout, description: 'Edit the main hero title, subtitle, and call-to-action' },
  { href: '/admin/about', label: 'About Section', icon: User, description: 'Manage your bio, approach, and statistics' },
  { href: '/admin/projects', label: 'Projects', icon: Briefcase, description: 'Add, edit, and manage your portfolio projects' },
  { href: '/admin/tech', label: 'Tech Stack', icon: Code, description: 'Update your technology marquee items' },
  { href: '/admin/footer', label: 'Footer', icon: FileText, description: 'Edit footer content and social links' },
  { href: '/admin/navigation', label: 'Navigation', icon: LinkIcon, description: 'Manage navigation menu links' },
  { href: '/admin/settings', label: 'Site Settings', icon: Settings, description: 'Configure site name and branding' },
]

export default async function AdminDashboard() {
  const supabase = await createClient()
  
  // Get counts for dashboard stats
  const [
    { count: projectsCount },
    { count: techCount },
    { count: socialCount },
  ] = await Promise.all([
    supabase.from('projects').select('*', { count: 'exact', head: true }),
    supabase.from('tech_items').select('*', { count: 'exact', head: true }),
    supabase.from('social_links').select('*', { count: 'exact', head: true }),
  ])

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-light tracking-wider text-white">Dashboard</h1>
        <p className="mt-2 text-white/50">Manage your portfolio content</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-3 gap-4">
        <div className="border border-white/10 bg-white/5 p-6">
          <p className="text-3xl font-light text-white">{projectsCount || 0}</p>
          <p className="text-sm text-white/50">Projects</p>
        </div>
        <div className="border border-white/10 bg-white/5 p-6">
          <p className="text-3xl font-light text-white">{techCount || 0}</p>
          <p className="text-sm text-white/50">Tech Items</p>
        </div>
        <div className="border border-white/10 bg-white/5 p-6">
          <p className="text-3xl font-light text-white">{socialCount || 0}</p>
          <p className="text-sm text-white/50">Social Links</p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-4">
        {sections.map((section) => {
          const Icon = section.icon
          return (
            <Link
              key={section.href}
              href={section.href}
              className="group border border-white/10 bg-white/5 p-6 transition-all hover:border-white/30 hover:bg-white/10"
            >
              <div className="flex items-center gap-3">
                <Icon className="h-5 w-5 text-white/60 group-hover:text-white" />
                <h3 className="text-lg font-light text-white">{section.label}</h3>
              </div>
              <p className="mt-2 text-sm text-white/50">{section.description}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
