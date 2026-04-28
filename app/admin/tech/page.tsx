'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { Save, Loader2, Plus, Trash2, GripVertical } from 'lucide-react'

interface TechItem {
  id: string
  name: string
  icon_name: string
  display_order: number
  is_active: boolean
}

export default function TechAdminPage() {
  const [items, setItems] = useState<TechItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [newItem, setNewItem] = useState({ name: '', icon_name: '' })
  const supabase = createClient()

  useEffect(() => {
    fetchItems()
  }, [])

  const fetchItems = async () => {
    const { data } = await supabase
      .from('tech_items')
      .select('*')
      .order('display_order')
    
    if (data) setItems(data)
    setIsLoading(false)
  }

  const addItem = async () => {
    if (!newItem.name.trim()) return
    
    const { data, error } = await supabase
      .from('tech_items')
      .insert({
        name: newItem.name,
        icon_name: newItem.icon_name || 'code',
        display_order: items.length + 1,
        is_active: true,
      })
      .select()
      .single()

    if (data) {
      setItems([...items, data])
      setNewItem({ name: '', icon_name: '' })
      setMessage({ type: 'success', text: 'Item added successfully' })
    }
  }

  const deleteItem = async (id: string) => {
    await supabase.from('tech_items').delete().eq('id', id)
    setItems(items.filter(item => item.id !== id))
  }

  const updateItem = async (id: string, updates: Partial<TechItem>) => {
    await supabase.from('tech_items').update(updates).eq('id', id)
    setItems(items.map(item => item.id === id ? { ...item, ...updates } : item))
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
        <h1 className="text-3xl font-light tracking-wider text-white">Tech Stack</h1>
        <p className="mt-2 text-white/50">Manage your technology marquee items</p>
      </div>

      {message && (
        <div className={`mb-6 border p-4 ${message.type === 'success' ? 'border-green-500/50 bg-green-500/10 text-green-400' : 'border-red-500/50 bg-red-500/10 text-red-400'}`}>
          {message.text}
        </div>
      )}

      <div className="border border-white/10 p-6">
        <h2 className="mb-4 text-lg font-light text-white">Technologies</h2>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <GripVertical className="h-4 w-4 text-white/30" />
              <input
                type="text"
                value={item.name}
                onChange={(e) => updateItem(item.id, { name: e.target.value })}
                className="flex-1 border border-white/20 bg-transparent px-4 py-2 text-white focus:border-white focus:outline-none"
                placeholder="Technology name"
              />
              <input
                type="text"
                value={item.icon_name || ''}
                onChange={(e) => updateItem(item.id, { icon_name: e.target.value })}
                className="w-32 border border-white/20 bg-transparent px-4 py-2 text-white focus:border-white focus:outline-none"
                placeholder="Icon name"
              />
              <label className="flex items-center gap-2 text-white/70">
                <input
                  type="checkbox"
                  checked={item.is_active}
                  onChange={(e) => updateItem(item.id, { is_active: e.target.checked })}
                  className="h-4 w-4"
                />
                Active
              </label>
              <button
                onClick={() => deleteItem(item.id)}
                className="p-2 text-white/50 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          
          {/* Add new item */}
          <div className="flex items-center gap-3 border-t border-white/10 pt-4">
            <div className="w-4" />
            <input
              type="text"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              placeholder="New technology name"
              className="flex-1 border border-white/20 bg-transparent px-4 py-2 text-white placeholder:text-white/30 focus:border-white focus:outline-none"
            />
            <input
              type="text"
              value={newItem.icon_name}
              onChange={(e) => setNewItem({ ...newItem, icon_name: e.target.value })}
              placeholder="Icon name"
              className="w-32 border border-white/20 bg-transparent px-4 py-2 text-white placeholder:text-white/30 focus:border-white focus:outline-none"
            />
            <button
              onClick={addItem}
              className="flex items-center gap-2 border border-white/20 px-4 py-2 text-white/70 hover:border-white hover:text-white"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
        </div>

        <p className="mt-4 text-xs text-white/40">
          Icon names use Lucide icons. Examples: code, layers, database, server, box, monitor, palette, frame, file-code, figma
        </p>
      </div>
    </div>
  )
}
