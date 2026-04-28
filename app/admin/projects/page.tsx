'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { Save, Loader2, Plus, Trash2, Edit2, X } from 'lucide-react'

interface Project {
  id: string
  title: string
  category: string
  description: string
  image_url: string
  project_url: string
  year: string
  display_order: number
  is_featured: boolean
  is_active: boolean
}

export default function ProjectsAdminPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    const { data } = await supabase
      .from('projects')
      .select('*')
      .order('display_order')
    
    if (data) setProjects(data)
    setIsLoading(false)
  }

  const openModal = (project?: Project) => {
    if (project) {
      setEditingProject(project)
    } else {
      setEditingProject({
        id: '',
        title: '',
        category: '',
        description: '',
        image_url: '',
        project_url: '',
        year: new Date().getFullYear().toString(),
        display_order: projects.length + 1,
        is_featured: false,
        is_active: true,
      })
    }
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setEditingProject(null)
    setIsModalOpen(false)
  }

  const handleSave = async () => {
    if (!editingProject) return
    setIsSaving(true)
    setMessage(null)

    if (editingProject.id) {
      // Update existing
      const { error } = await supabase
        .from('projects')
        .update({
          title: editingProject.title,
          category: editingProject.category,
          description: editingProject.description,
          image_url: editingProject.image_url,
          project_url: editingProject.project_url,
          year: editingProject.year,
          display_order: editingProject.display_order,
          is_featured: editingProject.is_featured,
          is_active: editingProject.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', editingProject.id)

      if (error) {
        setMessage({ type: 'error', text: 'Failed to update project' })
      } else {
        setMessage({ type: 'success', text: 'Project updated successfully' })
        fetchProjects()
        closeModal()
      }
    } else {
      // Create new
      const { error } = await supabase
        .from('projects')
        .insert({
          title: editingProject.title,
          category: editingProject.category,
          description: editingProject.description,
          image_url: editingProject.image_url,
          project_url: editingProject.project_url,
          year: editingProject.year,
          display_order: editingProject.display_order,
          is_featured: editingProject.is_featured,
          is_active: editingProject.is_active,
        })

      if (error) {
        setMessage({ type: 'error', text: 'Failed to create project' })
      } else {
        setMessage({ type: 'success', text: 'Project created successfully' })
        fetchProjects()
        closeModal()
      }
    }
    setIsSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return
    
    await supabase.from('projects').delete().eq('id', id)
    setProjects(projects.filter(p => p.id !== id))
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
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-light tracking-wider text-white">Projects</h1>
          <p className="mt-2 text-white/50">Manage your portfolio projects</p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 border border-white bg-white px-4 py-2 text-sm font-medium text-black transition-all hover:bg-transparent hover:text-white"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      {message && (
        <div className={`mb-6 border p-4 ${message.type === 'success' ? 'border-green-500/50 bg-green-500/10 text-green-400' : 'border-red-500/50 bg-red-500/10 text-red-400'}`}>
          {message.text}
        </div>
      )}

      {/* Projects Grid */}
      <div className="grid gap-4">
        {projects.map((project) => (
          <div
            key={project.id}
            className="flex items-center gap-4 border border-white/10 bg-white/5 p-4"
          >
            {project.image_url && (
              <img
                src={project.image_url}
                alt={project.title}
                className="h-16 w-24 object-cover"
              />
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg text-white">{project.title}</h3>
                {project.is_featured && (
                  <span className="text-xs text-white/50 border border-white/20 px-2 py-0.5">Featured</span>
                )}
                {!project.is_active && (
                  <span className="text-xs text-red-400 border border-red-400/20 px-2 py-0.5">Hidden</span>
                )}
              </div>
              <p className="text-sm text-white/50">{project.category} - {project.year}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => openModal(project)}
                className="p-2 text-white/50 hover:text-white"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => handleDelete(project.id)}
                className="p-2 text-white/50 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-2xl border border-white/10 bg-black p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-light text-white">
                {editingProject.id ? 'Edit Project' : 'Add Project'}
              </h2>
              <button onClick={closeModal} className="text-white/50 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Title</label>
                  <input
                    type="text"
                    value={editingProject.title}
                    onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                    className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Category</label>
                  <input
                    type="text"
                    value={editingProject.category}
                    onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                    className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Description</label>
                <textarea
                  value={editingProject.description}
                  onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                  rows={3}
                  className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Image URL</label>
                  <input
                    type="text"
                    value={editingProject.image_url}
                    onChange={(e) => setEditingProject({ ...editingProject, image_url: e.target.value })}
                    className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Project URL</label>
                  <input
                    type="text"
                    value={editingProject.project_url}
                    onChange={(e) => setEditingProject({ ...editingProject, project_url: e.target.value })}
                    className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Year</label>
                  <input
                    type="text"
                    value={editingProject.year}
                    onChange={(e) => setEditingProject({ ...editingProject, year: e.target.value })}
                    className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs uppercase tracking-wider text-white/70">Display Order</label>
                  <input
                    type="number"
                    value={editingProject.display_order}
                    onChange={(e) => setEditingProject({ ...editingProject, display_order: parseInt(e.target.value) })}
                    className="w-full border border-white/20 bg-transparent px-4 py-3 text-white focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-white/70">
                  <input
                    type="checkbox"
                    checked={editingProject.is_featured}
                    onChange={(e) => setEditingProject({ ...editingProject, is_featured: e.target.checked })}
                    className="h-4 w-4"
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-white/70">
                  <input
                    type="checkbox"
                    checked={editingProject.is_active}
                    onChange={(e) => setEditingProject({ ...editingProject, is_active: e.target.checked })}
                    className="h-4 w-4"
                  />
                  Active
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={closeModal}
                className="border border-white/20 px-4 py-2 text-sm text-white/70 hover:border-white hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 border border-white bg-white px-4 py-2 text-sm font-medium text-black transition-all hover:bg-transparent hover:text-white disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
