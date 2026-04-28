'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { Save, Loader2, Plus, Trash2, GripVertical } from 'lucide-react'

interface FooterContent {
  id: string
  tagline: string
  email: string
  copyright_text: string
}

interface SocialLink {
  id: string
  platform: string
  url: string
  icon_name: string
  display_order: number
  is_active: boolean
}

export default function FooterAdminPage() {
  const [content, setContent] = useState<FooterContent | null>(null)
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [newLink, setNewLink] = useState({ platform: '', url: '', icon_name: '' })
  const supabase = createClient()

  useEffect(() => {
    fetchContent()
  }, [])

  const fetchContent = async () => {
    const [contentRes, linksRes] = await Promise.all([
      supabase.from('footer_content').select('*').single(),
      supabase.from('social_links').select('*').order('display_order'),
    ])
    
    if (contentRes.data) setContent(contentRes.data)
    if (linksRes.data) setSocialLinks(linksRes.data)
    setIsLoading(false)
  }

  const handleSave = async () => {
    if (!content) return
    setIsSaving(true)
    setMessage(null)

    const { error } = await supabase
      .from('footer_content')
      .update({
        tagline: content.tagline,
        email: content.email,
        copyright_text: content.copyright_text,
        updated_at: new Date().toISOString(),
      })
      .eq('id', content.id)

    if (error) {
      setMessage({ type: 'error', text: 'Failed to save changes' })
    } else {
      setMessage({ type: 'success', text: 'Changes saved successfully' })
    }
    setIsSaving(false)
  }

  const addSocialLink = async () => {
    if (!newLink.platform.trim() || !newLink.url.trim()) return
    
    const { data, error } = await supabase
      .from('social_links')
      .insert({
        platform: newLink.platform,
        url: newLink.url,
        icon_name: newLink.icon_name || newLink.platform.toLowerCase(),
        display_order: socialLinks.length + 1,
        is_active: true,
      })
      .select()
      .single()

    if (data) {
      setSocialLinks([...socialLinks, data])
      setNewLink({ platform: '', url: '', icon_name: '' })
    }
  }

  const deleteSocialLink = async (id: string) => {
    await supabase.from('social_links').delete().eq('id', id)
    setSocialLinks(socialLinks.filter(link => link.id !== id))
  }

  const updateSocialLink = async (id: string, updates: Partial<SocialLink>) => {
    await supabase.from('social_links').update(updates).eq('id', id)
    setSocialLinks(socialLinks.map(link => link.id === id ? { ...link, ...updates } : link))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-white/50" />
      </div>
    )
  }

  if (!content) {
    return <div className="text-white/50">No footer content found</div>
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-light tracking-wider text-white">Footer</h1>
          <p className="mt-2 text-white/50">Edit footer content and social links</p>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 border border-white bg-white px-4 py-2 text-sm font-medium text-black transition-all hover:bg-transparent hover:text-white disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Changes
        </button>
      </div>

      {message && (
        <div className={`mb-6 border p-4 ${message.type === 'success' ? 'border-green-500/50 bg-green-500/10 text-green-400' : 'border-red-500/50 bg-red-500/10 text-red-400'}`}>
          {message.text}
        </div>
      )}

      <div className="space-y-8">
        {/* Main Content */}
        <div className="border border-white/10 p-6">
          <h2 className="mb-4 text-lg font-light text-white">Footer Content</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Tagline</label>
              <textarea
                value={content.tagline}
                onChange={(e) => setContent({ ...content, tagline: e.target.value })}
                rows={2}
                className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Email</label>
                <input
                  type="email"
                  value={content.email}
                  onChange={(e) => setContent({ ...content, email: e.target.value })}
                  className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Copyright Text</label>
                <input
                  type="text"
                  value={content.copyright_text}
                  onChange={(e) => setContent({ ...content, copyright_text: e.target.value })}
                  className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="border border-white/10 p-6">
          <h2 className="mb-4 text-lg font-light text-white">Social Links</h2>
          <div className="space-y-3">
            {socialLinks.map((link) => (
              <div key={link.id} className="flex items-center gap-3">
                <GripVertical className="h-4 w-4 text-white/30" />
                <input
                  type="text"
                  value={link.platform}
                  onChange={(e) => updateSocialLink(link.id, { platform: e.target.value })}
                  className="w-32 border border-white/20 bg-transparent px-4 py-2 text-white focus:border-white focus:outline-none"
                  placeholder="Platform"
                />
                <input
                  type="text"
                  value={link.url}
                  onChange={(e) => updateSocialLink(link.id, { url: e.target.value })}
                  className="flex-1 border border-white/20 bg-transparent px-4 py-2 text-white focus:border-white focus:outline-none"
                  placeholder="URL"
                />
                <input
                  type="text"
                  value={link.icon_name || ''}
                  onChange={(e) => updateSocialLink(link.id, { icon_name: e.target.value })}
                  className="w-24 border border-white/20 bg-transparent px-4 py-2 text-white focus:border-white focus:outline-none"
                  placeholder="Icon"
                />
                <label className="flex items-center gap-2 text-white/70">
                  <input
                    type="checkbox"
                    checked={link.is_active}
                    onChange={(e) => updateSocialLink(link.id, { is_active: e.target.checked })}
                    className="h-4 w-4"
                  />
                  Active
                </label>
                <button
                  onClick={() => deleteSocialLink(link.id)}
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
                value={newLink.platform}
                onChange={(e) => setNewLink({ ...newLink, platform: e.target.value })}
                placeholder="Platform"
                className="w-32 border border-white/20 bg-transparent px-4 py-2 text-white placeholder:text-white/30 focus:border-white focus:outline-none"
              />
              <input
                type="text"
                value={newLink.url}
                onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                placeholder="https://..."
                className="flex-1 border border-white/20 bg-transparent px-4 py-2 text-white placeholder:text-white/30 focus:border-white focus:outline-none"
              />
              <input
                type="text"
                value={newLink.icon_name}
                onChange={(e) => setNewLink({ ...newLink, icon_name: e.target.value })}
                placeholder="Icon"
                className="w-24 border border-white/20 bg-transparent px-4 py-2 text-white placeholder:text-white/30 focus:border-white focus:outline-none"
              />
              <button
                onClick={addSocialLink}
                className="flex items-center gap-2 border border-white/20 px-4 py-2 text-white/70 hover:border-white hover:text-white"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
          </div>

          <p className="mt-4 text-xs text-white/40">
            Icon names: twitter, github, linkedin, instagram, facebook, youtube, dribbble, behance
          </p>
        </div>
      </div>
    </div>
  )
}
