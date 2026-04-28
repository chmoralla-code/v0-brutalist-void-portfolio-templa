'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { Save, Loader2, Plus, Trash2, GripVertical } from 'lucide-react'

interface AboutContent {
  id: string
  section_title: string
  main_heading: string
  bio_text: string
  approach_title: string
  approach_text: string
  experience_years: string
  experience_label: string
  projects_count: string
  projects_label: string
}

interface Statement {
  id: string
  statement_text: string
  display_order: number
  is_active: boolean
}

export default function AboutAdminPage() {
  const [content, setContent] = useState<AboutContent | null>(null)
  const [statements, setStatements] = useState<Statement[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [newStatement, setNewStatement] = useState('')
  const supabase = createClient()

  useEffect(() => {
    fetchContent()
  }, [])

  const fetchContent = async () => {
    const [contentRes, statementsRes] = await Promise.all([
      supabase.from('about_content').select('*').single(),
      supabase.from('about_statements').select('*').order('display_order'),
    ])
    
    if (contentRes.data) setContent(contentRes.data)
    if (statementsRes.data) setStatements(statementsRes.data)
    setIsLoading(false)
  }

  const handleSave = async () => {
    if (!content) return
    setIsSaving(true)
    setMessage(null)

    const { error } = await supabase
      .from('about_content')
      .update({
        ...content,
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

  const addStatement = async () => {
    if (!newStatement.trim()) return
    
    const { data, error } = await supabase
      .from('about_statements')
      .insert({
        statement_text: newStatement,
        display_order: statements.length + 1,
        is_active: true,
      })
      .select()
      .single()

    if (data) {
      setStatements([...statements, data])
      setNewStatement('')
    }
  }

  const deleteStatement = async (id: string) => {
    await supabase.from('about_statements').delete().eq('id', id)
    setStatements(statements.filter(s => s.id !== id))
  }

  const updateStatement = async (id: string, text: string) => {
    await supabase.from('about_statements').update({ statement_text: text }).eq('id', id)
    setStatements(statements.map(s => s.id === id ? { ...s, statement_text: text } : s))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-white/50" />
      </div>
    )
  }

  if (!content) {
    return <div className="text-white/50">No about content found</div>
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-light tracking-wider text-white">About Section</h1>
          <p className="mt-2 text-white/50">Edit your about content and statements</p>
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
          <h2 className="mb-4 text-lg font-light text-white">Main Content</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Section Title</label>
                <input
                  type="text"
                  value={content.section_title}
                  onChange={(e) => setContent({ ...content, section_title: e.target.value })}
                  className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Main Heading</label>
                <input
                  type="text"
                  value={content.main_heading}
                  onChange={(e) => setContent({ ...content, main_heading: e.target.value })}
                  className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Bio Text</label>
              <textarea
                value={content.bio_text}
                onChange={(e) => setContent({ ...content, bio_text: e.target.value })}
                rows={3}
                className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Approach Title</label>
                <input
                  type="text"
                  value={content.approach_title}
                  onChange={(e) => setContent({ ...content, approach_title: e.target.value })}
                  className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Approach Text</label>
                <input
                  type="text"
                  value={content.approach_text}
                  onChange={(e) => setContent({ ...content, approach_text: e.target.value })}
                  className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="border border-white/10 p-6">
          <h2 className="mb-4 text-lg font-light text-white">Statistics</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Experience Years</label>
              <input
                type="text"
                value={content.experience_years}
                onChange={(e) => setContent({ ...content, experience_years: e.target.value })}
                className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Experience Label</label>
              <input
                type="text"
                value={content.experience_label}
                onChange={(e) => setContent({ ...content, experience_label: e.target.value })}
                className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Projects Count</label>
              <input
                type="text"
                value={content.projects_count}
                onChange={(e) => setContent({ ...content, projects_count: e.target.value })}
                className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Projects Label</label>
              <input
                type="text"
                value={content.projects_label}
                onChange={(e) => setContent({ ...content, projects_label: e.target.value })}
                className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Statements */}
        <div className="border border-white/10 p-6">
          <h2 className="mb-4 text-lg font-light text-white">Rotating Statements</h2>
          <div className="space-y-3">
            {statements.map((statement) => (
              <div key={statement.id} className="flex items-center gap-3">
                <GripVertical className="h-4 w-4 text-white/30" />
                <input
                  type="text"
                  value={statement.statement_text}
                  onChange={(e) => updateStatement(statement.id, e.target.value)}
                  className="flex-1 border border-white/20 bg-transparent px-4 py-2 text-white focus:border-white focus:outline-none"
                />
                <button
                  onClick={() => deleteStatement(statement.id)}
                  className="p-2 text-white/50 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={newStatement}
                onChange={(e) => setNewStatement(e.target.value)}
                placeholder="Add new statement..."
                className="flex-1 border border-white/20 bg-transparent px-4 py-2 text-white placeholder:text-white/30 focus:border-white focus:outline-none"
              />
              <button
                onClick={addStatement}
                className="flex items-center gap-2 border border-white/20 px-4 py-2 text-white/70 hover:border-white hover:text-white"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
