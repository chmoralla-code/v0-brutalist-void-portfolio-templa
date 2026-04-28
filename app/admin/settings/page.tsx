'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { Save, Loader2 } from 'lucide-react'

interface SiteSettings {
  id: string
  site_name: string
  site_tagline: string
  logo_text: string
  primary_color: string
  accent_color: string
}

export default function SettingsAdminPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .single()
    
    if (data) setSettings(data)
    setIsLoading(false)
  }

  const handleSave = async () => {
    if (!settings) return
    setIsSaving(true)
    setMessage(null)

    const { error } = await supabase
      .from('site_settings')
      .update({
        site_name: settings.site_name,
        site_tagline: settings.site_tagline,
        logo_text: settings.logo_text,
        primary_color: settings.primary_color,
        accent_color: settings.accent_color,
        updated_at: new Date().toISOString(),
      })
      .eq('id', settings.id)

    if (error) {
      setMessage({ type: 'error', text: 'Failed to save changes' })
    } else {
      setMessage({ type: 'success', text: 'Settings saved successfully' })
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

  if (!settings) {
    return <div className="text-white/50">No settings found</div>
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-light tracking-wider text-white">Site Settings</h1>
          <p className="mt-2 text-white/50">Configure your site name and branding</p>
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
        {/* Branding */}
        <div className="border border-white/10 p-6">
          <h2 className="mb-4 text-lg font-light text-white">Branding</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Site Name</label>
                <input
                  type="text"
                  value={settings.site_name}
                  onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
                  className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Logo Text</label>
                <input
                  type="text"
                  value={settings.logo_text}
                  onChange={(e) => setSettings({ ...settings, logo_text: e.target.value })}
                  className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Site Tagline</label>
              <input
                type="text"
                value={settings.site_tagline}
                onChange={(e) => setSettings({ ...settings, site_tagline: e.target.value })}
                className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Colors */}
        <div className="border border-white/10 p-6">
          <h2 className="mb-4 text-lg font-light text-white">Colors</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Primary Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={settings.primary_color}
                  onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                  className="h-10 w-10 cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={settings.primary_color}
                  onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                  className="flex-1 border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Accent Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={settings.accent_color}
                  onChange={(e) => setSettings({ ...settings, accent_color: e.target.value })}
                  className="h-10 w-10 cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={settings.accent_color}
                  onChange={(e) => setSettings({ ...settings, accent_color: e.target.value })}
                  className="flex-1 border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="border border-white/10 p-6">
          <h2 className="mb-4 text-lg font-light text-white">Preview</h2>
          <div className="flex items-center gap-4 rounded bg-black p-4">
            <span className="text-2xl font-light tracking-wider" style={{ color: settings.primary_color }}>
              {settings.logo_text}
            </span>
            <span className="text-sm" style={{ color: settings.accent_color }}>
              {settings.site_tagline}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
