'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Home, 
  Layout, 
  User, 
  Briefcase, 
  Code, 
  FileText,
  Settings,
  Link as LinkIcon
} from 'lucide-react'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: Home },
  { href: '/admin/hero', label: 'Hero', icon: Layout },
  { href: '/admin/about', label: 'About', icon: User },
  { href: '/admin/projects', label: 'Projects', icon: Briefcase },
  { href: '/admin/tech', label: 'Tech Stack', icon: Code },
  { href: '/admin/footer', label: 'Footer', icon: FileText },
  { href: '/admin/navigation', label: 'Navigation', icon: LinkIcon },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export function AdminNav() {
  const pathname = usePathname()

  return (
    <aside className="w-64 border-r border-white/10 bg-black">
      <div className="flex h-16 items-center border-b border-white/10 px-6">
        <Link href="/" className="text-xl font-light tracking-wider text-white">
          VOID
        </Link>
        <span className="ml-2 text-xs text-white/50">ADMIN</span>
      </div>
      <nav className="p-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== '/admin' && pathname.startsWith(item.href))
            const Icon = item.icon
            
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 rounded px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-white/60 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
