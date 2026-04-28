"use client"

import { useState, useEffect, useCallback } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/hooks/use-toast"
import { GitBranch, Save, Upload, RotateCw, Plus, Trash2 } from "lucide-react"

interface ContentData {
  navbar?: any
  hero?: any
  about?: any
  works?: any
  footer?: any
  [key: string]: any
}

interface GitStatus {
  branch: string
  hasChanges: boolean
  changeCount: number
  lastCommit: string | null
}

export default function AdminDashboard() {
  const [content, setContent] = useState<ContentData>({})
  const [gitStatus, setGitStatus] = useState<GitStatus | null>(null)
  const [commitMessage, setCommitMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isCommitting, setIsCommitting] = useState(false)
  const [passwordInput, setPasswordInput] = useState("")
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Simple admin password (change this in production!)
  const ADMIN_PASSWORD = "admin123"

  const fetchContent = useCallback(async () => {
    try {
      const response = await fetch("/api/content")
      if (response.ok) {
        const data = await response.json()
        setContent(data)
      }
    } catch (error) {
      console.error("Failed to fetch content:", error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchGitStatus = useCallback(async () => {
    try {
      const response = await fetch("/api/git/commit")
      if (response.ok) {
        const status = await response.json()
        setGitStatus(status)
      }
    } catch (error) {
      console.error("Failed to fetch git status:", error)
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      fetchContent()
      fetchGitStatus()
      const interval = setInterval(fetchGitStatus, 5000)
      return () => clearInterval(interval)
    }
  }, [isAuthenticated, fetchContent, fetchGitStatus])

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAuthenticated(true)
      setPasswordInput("")
      toast({
        title: "Authenticated",
        description: "Welcome to the admin dashboard!",
      })
    } else {
      toast({
        title: "Authentication Failed",
        description: "Invalid password",
        variant: "destructive",
      })
    }
  }

  const saveContent = async () => {
    setIsSaving(true)
    try {
      const response = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Content saved successfully!",
        })
        fetchGitStatus()
      } else {
        toast({
          title: "Error",
          description: "Failed to save content",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred while saving",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const commitAndPush = async (shouldPush: boolean = false) => {
    if (!commitMessage.trim()) {
      toast({
        title: "Error",
        description: "Please enter a commit message",
        variant: "destructive",
      })
      return
    }

    setIsCommitting(true)
    try {
      const response = await fetch("/api/git/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: commitMessage,
          push: shouldPush,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: shouldPush ? "Committed and pushed!" : "Changes committed!",
        })
        setCommitMessage("")
        fetchGitStatus()
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to commit",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred",
        variant: "destructive",
      })
    } finally {
      setIsCommitting(false)
    }
  }

  const updateNestedValue = (path: string[], value: any) => {
    setContent((prev) => {
      const newContent = JSON.parse(JSON.stringify(prev))
      let current = newContent
      for (let i = 0; i < path.length - 1; i++) {
        if (!(path[i] in current)) {
          current[path[i]] = {}
        }
        current = current[path[i]]
      }
      current[path[path.length - 1]] = value
      return newContent
    })
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Card className="bg-white/5 border-white/10 p-8">
            <h1 className="text-3xl font-light mb-2 text-center">Admin Portal</h1>
            <p className="text-muted-foreground text-center mb-8">Secure Access Required</p>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <Input
                type="password"
                placeholder="Enter admin password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="bg-white/5 border-white/10"
              />
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                Access Admin Dashboard
              </Button>
            </form>
          </Card>
        </motion.div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-t-2 border-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 md:p-8">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-light mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground font-mono text-sm">Manage all website content</p>
          </div>

          {gitStatus && (
            <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-lg border border-white/10">
              <GitBranch className="w-4 h-4" />
              <span className="font-mono text-sm">
                {gitStatus.branch}
                {gitStatus.hasChanges && (
                  <span className="ml-2 text-yellow-500">
                    • {gitStatus.changeCount} uncommitted changes
                  </span>
                )}
              </span>
            </div>
          )}
        </div>

        {/* Git Operations Card */}
        <Card className="bg-white/5 border-white/10 p-6 mb-8">
          <h2 className="text-lg font-light mb-4 flex items-center gap-2">
            <GitBranch className="w-5 h-5" />
            Git Operations
          </h2>

          <div className="space-y-4">
            <Textarea
              placeholder="Enter commit message..."
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              className="bg-white/5 border-white/10 min-h-24"
            />

            <div className="flex gap-2 flex-wrap">
              <Button
                onClick={() => commitAndPush(false)}
                disabled={isCommitting || !gitStatus?.hasChanges}
                className="gap-2"
              >
                <Save className="w-4 h-4" />
                Commit Changes
              </Button>
              <Button
                onClick={() => commitAndPush(true)}
                disabled={isCommitting || !gitStatus?.hasChanges}
                variant="secondary"
                className="gap-2"
              >
                <Upload className="w-4 h-4" />
                Commit & Push
              </Button>
              <Button
                onClick={fetchGitStatus}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <RotateCw className="w-4 h-4" />
                Refresh Status
              </Button>
            </div>

            {gitStatus?.lastCommit && (
              <div className="bg-green-500/10 border border-green-500/20 rounded p-3">
                <p className="text-xs text-muted-foreground mb-1">Last Commit:</p>
                <p className="text-sm font-mono text-green-400">{gitStatus.lastCommit}</p>
              </div>
            )}
          </div>
        </Card>

        {/* Content Editor */}
        <Tabs defaultValue="navbar" className="space-y-4">
          <TabsList className="bg-white/5 border-white/10">
            <TabsTrigger value="navbar">Navigation</TabsTrigger>
            <TabsTrigger value="hero">Hero Section</TabsTrigger>
            <TabsTrigger value="about">About Section</TabsTrigger>
            <TabsTrigger value="works">Works Section</TabsTrigger>
            <TabsTrigger value="footer">Footer</TabsTrigger>
          </TabsList>

          {/* Navbar Tab */}
          <TabsContent value="navbar" className="space-y-4">
            <Card className="bg-white/5 border-white/10 p-6">
              <h3 className="text-lg font-light mb-4">Navigation Settings</h3>

              {/* Logo */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Logo Text</label>
                <Input
                  value={content.navbar?.logo || ""}
                  onChange={(e) => updateNestedValue(["navbar", "logo"], e.target.value)}
                  className="bg-white/5 border-white/10"
                />
              </div>

              {/* Nav Links */}
              <div className="mb-6">
                <h4 className="text-sm font-medium mb-3">Navigation Links</h4>
                <div className="space-y-3">
                  {(content.navbar?.navLinks || []).map((link: any, index: number) => (
                    <div key={index} className="space-y-2 p-3 bg-white/5 rounded border border-white/10">
                      <Input
                        placeholder="Label"
                        value={link.label}
                        onChange={(e) => {
                          const links = [...(content.navbar?.navLinks || [])]
                          links[index].label = e.target.value
                          updateNestedValue(["navbar", "navLinks"], links)
                        }}
                        className="bg-white/5 border-white/10"
                      />
                      <Input
                        placeholder="Link"
                        value={link.href}
                        onChange={(e) => {
                          const links = [...(content.navbar?.navLinks || [])]
                          links[index].href = e.target.value
                          updateNestedValue(["navbar", "navLinks"], links)
                        }}
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Social Links */}
              <div className="mb-4">
                <h4 className="text-sm font-medium mb-3">Social Links</h4>
                <div className="space-y-3">
                  {(content.navbar?.socialLinks || []).map((link: any, index: number) => (
                    <div key={index} className="space-y-2 p-3 bg-white/5 rounded border border-white/10">
                      <Input
                        placeholder="Label"
                        value={link.label}
                        onChange={(e) => {
                          const links = [...(content.navbar?.socialLinks || [])]
                          links[index].label = e.target.value
                          updateNestedValue(["navbar", "socialLinks"], links)
                        }}
                        className="bg-white/5 border-white/10"
                      />
                      <Input
                        placeholder="URL"
                        value={link.url}
                        onChange={(e) => {
                          const links = [...(content.navbar?.socialLinks || [])]
                          links[index].url = e.target.value
                          updateNestedValue(["navbar", "socialLinks"], links)
                        }}
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Hero Tab */}
          <TabsContent value="hero" className="space-y-4">
            <Card className="bg-white/5 border-white/10 p-6">
              <h3 className="text-lg font-light mb-4">Hero Section</h3>

              <div className="space-y-6">
                {/* Top Left */}
                <div>
                  <h4 className="text-sm font-medium mb-3">Top Left Section</h4>
                  <div className="space-y-2">
                    <Input
                      placeholder="Label"
                      value={content.hero?.topLeft?.label || ""}
                      onChange={(e) =>
                        updateNestedValue(["hero", "topLeft", "label"], e.target.value)
                      }
                      className="bg-white/5 border-white/10"
                    />
                    <Input
                      placeholder="Title"
                      value={content.hero?.topLeft?.title || ""}
                      onChange={(e) =>
                        updateNestedValue(["hero", "topLeft", "title"], e.target.value)
                      }
                      className="bg-white/5 border-white/10"
                    />
                    <Input
                      placeholder="Subtitle"
                      value={content.hero?.topLeft?.subtitle || ""}
                      onChange={(e) =>
                        updateNestedValue(["hero", "topLeft", "subtitle"], e.target.value)
                      }
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                </div>

                {/* Button */}
                <div>
                  <label className="block text-sm font-medium mb-2">Button Text</label>
                  <Input
                    value={content.hero?.button || ""}
                    onChange={(e) => updateNestedValue(["hero", "button"], e.target.value)}
                    className="bg-white/5 border-white/10"
                  />
                </div>

                {/* Bottom Right */}
                <div>
                  <h4 className="text-sm font-medium mb-3">Bottom Right Section</h4>
                  <div className="space-y-2">
                    <Input
                      placeholder="Label"
                      value={content.hero?.bottomRight?.label || ""}
                      onChange={(e) =>
                        updateNestedValue(["hero", "bottomRight", "label"], e.target.value)
                      }
                      className="bg-white/5 border-white/10"
                    />
                    <Input
                      placeholder="Title"
                      value={content.hero?.bottomRight?.title || ""}
                      onChange={(e) =>
                        updateNestedValue(["hero", "bottomRight", "title"], e.target.value)
                      }
                      className="bg-white/5 border-white/10"
                    />
                    <Input
                      placeholder="Subtitle"
                      value={content.hero?.bottomRight?.subtitle || ""}
                      onChange={(e) =>
                        updateNestedValue(["hero", "bottomRight", "subtitle"], e.target.value)
                      }
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* About Tab */}
          <TabsContent value="about" className="space-y-4">
            <Card className="bg-white/5 border-white/10 p-6">
              <h3 className="text-lg font-light mb-4">About Section</h3>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Section Label</label>
                  <Input
                    value={content.about?.label || ""}
                    onChange={(e) => updateNestedValue(["about", "label"], e.target.value)}
                    className="bg-white/5 border-white/10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Section Title</label>
                  <Input
                    value={content.about?.title || ""}
                    onChange={(e) => updateNestedValue(["about", "title"], e.target.value)}
                    className="bg-white/5 border-white/10"
                  />
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-3">Philosophy Statements</h4>
                <div className="space-y-2">
                  {(content.about?.statements || []).map((statement: string, index: number) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={statement}
                        onChange={(e) => {
                          const statements = [...(content.about?.statements || [])]
                          statements[index] = e.target.value
                          updateNestedValue(["about", "statements"], statements)
                        }}
                        className="bg-white/5 border-white/10 flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const statements = (content.about?.statements || []).filter(
                            (_: string, i: number) => i !== index
                          )
                          updateNestedValue(["about", "statements"], statements)
                        }}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Works Tab */}
          <TabsContent value="works" className="space-y-4">
            <Card className="bg-white/5 border-white/10 p-6">
              <h3 className="text-lg font-light mb-4">Works Section</h3>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Section Label</label>
                  <Input
                    value={content.works?.label || ""}
                    onChange={(e) => updateNestedValue(["works", "label"], e.target.value)}
                    className="bg-white/5 border-white/10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Section Title</label>
                  <Input
                    value={content.works?.title || ""}
                    onChange={(e) => updateNestedValue(["works", "title"], e.target.value)}
                    className="bg-white/5 border-white/10"
                  />
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-3">Projects</h4>
                <div className="space-y-4">
                  {(content.works?.projects || []).map((project: any, index: number) => (
                    <div key={index} className="p-4 bg-white/5 rounded border border-white/10">
                      <div className="space-y-3">
                        <Input
                          placeholder="Project Title"
                          value={project.title}
                          onChange={(e) => {
                            const projects = [...(content.works?.projects || [])]
                            projects[index].title = e.target.value
                            updateNestedValue(["works", "projects"], projects)
                          }}
                          className="bg-white/5 border-white/10"
                        />

                        <Input
                          placeholder="Image URL"
                          value={project.image}
                          onChange={(e) => {
                            const projects = [...(content.works?.projects || [])]
                            projects[index].image = e.target.value
                            updateNestedValue(["works", "projects"], projects)
                          }}
                          className="bg-white/5 border-white/10"
                        />

                        <Input
                          placeholder="Year"
                          value={project.year}
                          onChange={(e) => {
                            const projects = [...(content.works?.projects || [])]
                            projects[index].year = e.target.value
                            updateNestedValue(["works", "projects"], projects)
                          }}
                          className="bg-white/5 border-white/10"
                        />

                        <Textarea
                          placeholder="Description"
                          value={project.description || ""}
                          onChange={(e) => {
                            const projects = [...(content.works?.projects || [])]
                            projects[index].description = e.target.value
                            updateNestedValue(["works", "projects"], projects)
                          }}
                          className="bg-white/5 border-white/10"
                        />

                        <div>
                          <label className="block text-xs font-medium mb-2">Tags (comma-separated)</label>
                          <Input
                            value={(project.tags || []).join(", ")}
                            onChange={(e) => {
                              const projects = [...(content.works?.projects || [])]
                              projects[index].tags = e.target.value.split(",").map((t) => t.trim())
                              updateNestedValue(["works", "projects"], projects)
                            }}
                            className="bg-white/5 border-white/10"
                          />
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const projects = (content.works?.projects || []).filter(
                              (_: any, i: number) => i !== index
                            )
                            updateNestedValue(["works", "projects"], projects)
                          }}
                          className="text-red-500 hover:text-red-600 w-full"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Project
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Footer Tab */}
          <TabsContent value="footer" className="space-y-4">
            <Card className="bg-white/5 border-white/10 p-6">
              <h3 className="text-lg font-light mb-4">Footer Section</h3>

              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-medium mb-3">CTA Section</h4>
                  <div className="space-y-3">
                    <Input
                      placeholder="CTA First Text"
                      value={content.footer?.cta?.text || ""}
                      onChange={(e) =>
                        updateNestedValue(["footer", "cta", "text"], e.target.value)
                      }
                      className="bg-white/5 border-white/10"
                    />
                    <Input
                      placeholder="CTA Highlighted Text"
                      value={content.footer?.cta?.highlight || ""}
                      onChange={(e) =>
                        updateNestedValue(["footer", "cta", "highlight"], e.target.value)
                      }
                      className="bg-white/5 border-white/10"
                    />
                    <Input
                      placeholder="Email"
                      value={content.footer?.cta?.email || ""}
                      onChange={(e) =>
                        updateNestedValue(["footer", "cta", "email"], e.target.value)
                      }
                      className="bg-white/5 border-white/10"
                    />
                    <Input
                      placeholder="Email Subject"
                      value={content.footer?.cta?.subject || ""}
                      onChange={(e) =>
                        updateNestedValue(["footer", "cta", "subject"], e.target.value)
                      }
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium mb-3">Footer Links</h4>
                  <div className="space-y-3">
                    {(content.footer?.links || []).map((link: any, index: number) => (
                      <div key={index} className="space-y-2 p-3 bg-white/5 rounded border border-white/10">
                        <Input
                          placeholder="Label"
                          value={link.label}
                          onChange={(e) => {
                            const links = [...(content.footer?.links || [])]
                            links[index].label = e.target.value
                            updateNestedValue(["footer", "links"], links)
                          }}
                          className="bg-white/5 border-white/10"
                        />
                        <Input
                          placeholder="URL"
                          value={link.url}
                          onChange={(e) => {
                            const links = [...(content.footer?.links || [])]
                            links[index].url = e.target.value
                            updateNestedValue(["footer", "links"], links)
                          }}
                          className="bg-white/5 border-white/10"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Save Button */}
        <div className="fixed bottom-8 right-8">
          <Button
            onClick={saveContent}
            disabled={isSaving}
            size="lg"
            className="gap-2 bg-blue-600 hover:bg-blue-700 shadow-lg"
          >
            <Save className="w-5 h-5" />
            {isSaving ? "Saving..." : "Save All Changes"}
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
