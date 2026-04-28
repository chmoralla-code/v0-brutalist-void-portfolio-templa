'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { Loader2, Plus, Trash2, GripVertical } from 'lucide-react'

interface NavLink {
  id: string
  label: string
  href: string
  display_order: number
  is_active: boolean
}

export default function NavigationAdminPage() {
  const [navLinks, setNavLinks] = useState<NavLink[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [newLink, setNewLink] = useState({ label: '', href: '' })
  const supabase = createClient()

  useEffect(() => {
    fetchLinks()
  }, [])

  const fetchLinks = async () => {
    const { data } = await supabase
      .from('nav_links')
      .select('*')
      .order('display_order')
    
    if (data) setNavLinks(data)
    setIsLoading(false)
  }

  const addLink = async () => {
    if (!newLink.label.trim() || !newLink.href.trim()) return
    
    const { data, error } = await supabase
      .from('nav_links')
      .insert({
        label: newLink.label,
        href: newLink.href,
        display_order: navLinks.length + 1,
        is_active: true,
      })
      .select()
      .single()

    if (data) {
      setNavLinks([...navLinks, data])
      setNewLink({ label: '', href: '' })
      setMessage({ type: 'success', text: 'Link added successfully' })
    }
  }

  const deleteLink = async (id: string) => {
    await supabase.from('nav_links').delete().eq('id', id)
    setNavLinks(navLinks.filter(link => link.id !== id))
  }

  const updateLink = async (id: string, updates: Partial<NavLink>) => {
    await supabase.from('nav_links').update(updates).eq('id', id)
    setNavLinks(navLinks.map(link => link.id === id ? { ...link, ...updates } : link))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-white/50" />
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-light tracking-wider text-white">Navigation</h1>
        <p className="mt-2 text-white/50">Manage navigation menu links</p>
      </div>

      {message && (
        <div className={`mb-6 border p-4 ${message.type === 'success' ? 'border-green-500/50 bg-green-500/10 text-green-400' : 'border-red-500/50 bg-red-500/10 text-red-400'}`}>
          {message.text}
        </div>
      )}

      <div className="border border-white/10 p-6">
        <h2 className="mb-4 text-lg font-light text-white">Navigation Links</h2>
        <div className="space-y-3">
          {navLinks.map((link) => (
            <div key={link.id} className="flex items-center gap-3">
              <GripVertical className="h-4 w-4 text-white/30" />
              <input
                type="text"
                value={link.label}
                onChange={(e) => updateLink(link.id, { label: e.target.value })}
                className="w-40 border border-white/20 bg-transparent px-4 py-2 text-white focus:border-white focus:outline-none"
                placeholder="Label"
              />
              <input
                type="text"
                value={link.href}
                onChange={(e) => updateLink(link.id, { href: e.target.value })}
                className="flex-1 border border-white/20 bg-transparent px-4 py-2 text-white focus:border-white focus:outline-none"
                placeholder="Link (e.g., #works, /page)"
              />
              <label className="flex items-center gap-2 text-white/70">
                <input
                  type="checkbox"
                  checked={link.is_active}
                  onChange={(e) => updateLink(link.id, { is_active: e.target.checked })}
                  className="h-4 w-4"
                />
                Active
              </label>
              <button
                onClick={() => deleteLink(link.id)}
                className="p-2 text-white/50 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          
          {/* Add new link */}
          <div className="flex items-center gap-3 border-t border-white/10 pt-4">
            <div className="w-4" />
            <input
              type="text"
              value={newLink.label}
              onChange={(e) => setNewLink({ ...newLink, label: e.target.value })}
              placeholder="Label"
              className="w-40 border border-white/20 bg-transparent px-4 py-2 text-white placeholder:text-white/30 focus:border-white focus:outline-none"
            />
            <input
              type="text"
              value={newLink.href}
              onChange={(e) => setNewLink({ ...newLink, href: e.target.value })}
              placeholder="Link (e.g., #about, /contact)"
              className="flex-1 border border-white/20 bg-transparent px-4 py-2 text-white placeholder:text-white/30 focus:border-white focus:outline-none"
            />
            <button
              onClick={addLink}
              className="flex items-center gap-2 border border-white/20 px-4 py-2 text-white/70 hover:border-white hover:text-white"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
        </div>

        <p className="mt-4 text-xs text-white/40">
          Use # for anchor links (e.g., #works, #about) or / for page links (e.g., /contact)
        </p>
      </div>
    </div>
  )
}
