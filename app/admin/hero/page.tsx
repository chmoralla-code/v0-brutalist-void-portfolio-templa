'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { Save, Loader2 } from 'lucide-react'

interface HeroContent {
  id: string
  title: string
  subtitle: string
  description: string
  cta_text: string
  cta_link: string
  scroll_text: string
}

export default function HeroAdminPage() {
  const [content, setContent] = useState<HeroContent | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchContent()
  }, [])

  const fetchContent = async () => {
    const { data, error } = await supabase
      .from('hero_content')
      .select('*')
      .single()
    
    if (data) setContent(data)
    setIsLoading(false)
  }

  const handleSave = async () => {
    if (!content) return
    setIsSaving(true)
    setMessage(null)

    const { error } = await supabase
      .from('hero_content')
      .update({
        title: content.title,
        subtitle: content.subtitle,
        description: content.description,
        cta_text: content.cta_text,
        cta_link: content.cta_link,
        scroll_text: content.scroll_text,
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-white/50" />
      </div>
    )
  }

  if (!content) {
    return <div className="text-white/50">No hero content found</div>
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-light tracking-wider text-white">Hero Section</h1>
          <p className="mt-2 text-white/50">Edit your main hero content</p>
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

      <div className="space-y-6">
        <div>
          <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Title</label>
          <input
            type="text"
            value={content.title}
            onChange={(e) => setContent({ ...content, title: e.target.value })}
            className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Subtitle</label>
          <input
            type="text"
            value={content.subtitle}
            onChange={(e) => setContent({ ...content, subtitle: e.target.value })}
            className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Description</label>
          <textarea
            value={content.description}
            onChange={(e) => setContent({ ...content, description: e.target.value })}
            rows={3}
            className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">CTA Button Text</label>
            <input
              type="text"
              value={content.cta_text}
              onChange={(e) => setContent({ ...content, cta_text: e.target.value })}
              className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">CTA Link</label>
            <input
              type="text"
              value={content.cta_link}
              onChange={(e) => setContent({ ...content, cta_link: e.target.value })}
              className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Scroll Text</label>
          <input
            type="text"
            value={content.scroll_text}
            onChange={(e) => setContent({ ...content, scroll_text: e.target.value })}
            className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
          />
        </div>
      </div>
    </div>
  )
}
