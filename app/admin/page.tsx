"use client"

import Link from "next/link"
import { useCallback, useMemo, useState } from "react"
import { defaultSiteSettings, normalizeSiteSettings, type NavLink, type SiteSettings } from "@/lib/site-settings"

type Project = {
  id?: string
  title: string
  tags: string[]
  image: string
  year: string
}

type Statement = {
  id?: string
  statement: string
  order: number
}

type AdminError = {
  error?: string
}

function parseTags(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
}

function linksToMultiline(links: NavLink[]) {
  return links.map((link) => `${link.label}|${link.href}`).join("\n")
}

function parseMultilineLinks(value: string, fallback: NavLink[]) {
  const parsed = value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, href] = line.split("|").map((entry) => entry?.trim() || "")
      if (!label || !href) return null
      return { label, href }
    })
    .filter(Boolean) as NavLink[]

  return parsed.length > 0 ? parsed : fallback
}

function listToMultiline(value: string[]) {
  return value.join("\n")
}

function parseMultilineList(value: string, fallback: string[]) {
  const parsed = value
    .split("\n")
    .map((entry) => entry.trim())
    .filter(Boolean)
  return parsed.length > 0 ? parsed : fallback
}

export default function Admin() {
  const [adminSecret, setAdminSecret] = useState("")
  const [projects, setProjects] = useState<Project[]>([])
  const [statements, setStatements] = useState<Statement[]>([])
  const [projectTagsDrafts, setProjectTagsDrafts] = useState<Record<string, string>>({})
  const [newProject, setNewProject] = useState({
    title: "",
    year: "",
    image: "",
    tags: "",
  })
  const [newStatement, setNewStatement] = useState({
    statement: "",
    order: "0",
  })
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(defaultSiteSettings)
  const [navLinksText, setNavLinksText] = useState(linksToMultiline(defaultSiteSettings.navbar.links))
  const [socialLinksText, setSocialLinksText] = useState(linksToMultiline(defaultSiteSettings.footer.socialLinks))
  const [techPrimaryText, setTechPrimaryText] = useState(listToMultiline(defaultSiteSettings.tech.primaryItems))
  const [techSecondaryText, setTechSecondaryText] = useState(listToMultiline(defaultSiteSettings.tech.secondaryItems))
  const [loading, setLoading] = useState(false)
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const authHeaders = useMemo(
    () => ({
      "Content-Type": "application/json",
      "x-admin-secret": adminSecret,
    }),
    [adminSecret]
  )

  const requireSecret = () => {
    if (adminSecret.trim()) return true
    setError("Enter ADMIN_SECRET before making changes.")
    return false
  }

  const fetchContent = useCallback(async () => {
    setLoading(true)
    setError("")
    setMessage("")

    const [projectsRes, statementsRes, settingsRes] = await Promise.all([
      fetch("/api/projects"),
      fetch("/api/statements"),
      fetch("/api/site-settings"),
    ])

    if (!projectsRes.ok || !statementsRes.ok || !settingsRes.ok) {
      const projectsErr = projectsRes.ok ? "" : ((await projectsRes.json()) as AdminError).error || "Failed to load projects"
      const statementsErr = statementsRes.ok
        ? ""
        : ((await statementsRes.json()) as AdminError).error || "Failed to load statements"
      const settingsErr = settingsRes.ok ? "" : "Failed to load site settings"
      setError([projectsErr, statementsErr, settingsErr].filter(Boolean).join(" | "))
      setLoading(false)
      return
    }

    const projectsData = (await projectsRes.json()) as Project[]
    const statementsData = (await statementsRes.json()) as Statement[]
    const settingsData = normalizeSiteSettings(await settingsRes.json())

    setProjects(projectsData)
    setStatements(statementsData)
    setSiteSettings(settingsData)
    setNavLinksText(linksToMultiline(settingsData.navbar.links))
    setSocialLinksText(linksToMultiline(settingsData.footer.socialLinks))
    setTechPrimaryText(listToMultiline(settingsData.tech.primaryItems))
    setTechSecondaryText(listToMultiline(settingsData.tech.secondaryItems))
    setProjectTagsDrafts(
      Object.fromEntries(
        projectsData.map((project, index) => [
          project.id || `${project.title}-${project.year}-${index}`,
          (project.tags || []).join(", "),
        ])
      )
    )
    setLoading(false)
  }, [])

  const createProject = async () => {
    if (!requireSecret()) return
    setError("")
    setMessage("")

    const payload = {
      title: newProject.title.trim(),
      year: newProject.year.trim(),
      image: newProject.image.trim(),
      tags: parseTags(newProject.tags),
    }

    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const body = (await res.json()) as AdminError
      setError(body.error || "Failed to create project")
      return
    }

    setNewProject({ title: "", year: "", image: "", tags: "" })
    setMessage("Project created.")
    await fetchContent()
  }

  const uploadProjectImage = async (
    file: File,
    target: "new" | { index: number; id?: string; title: string; year: string }
  ) => {
    if (!requireSecret()) return
    setError("")
    setMessage("")

    const targetKey =
      target === "new" ? "new" : target.id || `${target.title}-${target.year}-${target.index}`
    setUploadingTarget(targetKey)

    const body = new FormData()
    body.append("file", file)

    const res = await fetch("/api/admin/uploads", {
      method: "POST",
      headers: {
        "x-admin-secret": adminSecret,
      },
      body,
    })

    setUploadingTarget(null)

    if (!res.ok) {
      const payload = (await res.json()) as AdminError
      setError(payload.error || "Image upload failed")
      return
    }

    const payload = (await res.json()) as { url?: string }
    if (!payload.url) {
      setError("Upload succeeded but no URL was returned.")
      return
    }

    if (target === "new") {
      setNewProject((prev) => ({ ...prev, image: payload.url || "" }))
    } else {
      setProjects((prev) =>
        prev.map((item, idx) => (idx === target.index ? { ...item, image: payload.url || "" } : item))
      )
    }
    setMessage("Image uploaded. Save the project to persist.")
  }

  const updateProject = async (project: Project, index: number) => {
    if (!requireSecret()) return
    if (!project.id) {
      setError("Project is missing id.")
      return
    }

    setError("")
    setMessage("")
    const key = project.id || `${project.title}-${project.year}-${index}`
    const tagsDraft = projectTagsDrafts[key] ?? project.tags.join(", ")
    const payload = {
      id: project.id,
      title: project.title.trim(),
      year: project.year.trim(),
      image: project.image.trim(),
      tags: parseTags(tagsDraft),
    }

    const res = await fetch("/api/admin/projects", {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const body = (await res.json()) as AdminError
      setError(body.error || "Failed to update project")
      return
    }

    setMessage("Project updated.")
    await fetchContent()
  }

  const deleteProject = async (id?: string) => {
    if (!requireSecret()) return
    if (!id) {
      setError("Project is missing id.")
      return
    }

    setError("")
    setMessage("")
    const res = await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: {
        "x-admin-secret": adminSecret,
      },
    })
    if (!res.ok) {
      const body = (await res.json()) as AdminError
      setError(body.error || "Failed to delete project")
      return
    }

    setMessage("Project deleted.")
    await fetchContent()
  }

  const createStatement = async () => {
    if (!requireSecret()) return
    setError("")
    setMessage("")

    const payload = {
      statement: newStatement.statement.trim(),
      order: Number(newStatement.order),
    }

    const res = await fetch("/api/admin/statements", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const body = (await res.json()) as AdminError
      setError(body.error || "Failed to create statement")
      return
    }

    setNewStatement({ statement: "", order: "0" })
    setMessage("Statement created.")
    await fetchContent()
  }

  const updateStatement = async (statement: Statement) => {
    if (!requireSecret()) return
    if (!statement.id) {
      setError("Statement is missing id.")
      return
    }

    setError("")
    setMessage("")
    const payload = {
      id: statement.id,
      statement: statement.statement.trim(),
      order: Number(statement.order),
    }

    const res = await fetch("/api/admin/statements", {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const body = (await res.json()) as AdminError
      setError(body.error || "Failed to update statement")
      return
    }

    setMessage("Statement updated.")
    await fetchContent()
  }

  const deleteStatement = async (id?: string) => {
    if (!requireSecret()) return
    if (!id) {
      setError("Statement is missing id.")
      return
    }

    setError("")
    setMessage("")
    const res = await fetch(`/api/admin/statements?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: {
        "x-admin-secret": adminSecret,
      },
    })
    if (!res.ok) {
      const body = (await res.json()) as AdminError
      setError(body.error || "Failed to delete statement")
      return
    }

    setMessage("Statement deleted.")
    await fetchContent()
  }

  const saveSiteSettings = async () => {
    if (!requireSecret()) return
    setError("")
    setMessage("")

    const payload = normalizeSiteSettings({
      ...siteSettings,
      navbar: {
        ...siteSettings.navbar,
        links: parseMultilineLinks(navLinksText, defaultSiteSettings.navbar.links),
      },
      tech: {
        ...siteSettings.tech,
        primaryItems: parseMultilineList(techPrimaryText, defaultSiteSettings.tech.primaryItems),
        secondaryItems: parseMultilineList(techSecondaryText, defaultSiteSettings.tech.secondaryItems),
      },
      footer: {
        ...siteSettings.footer,
        socialLinks: parseMultilineLinks(socialLinksText, defaultSiteSettings.footer.socialLinks),
      },
    })

    const res = await fetch("/api/admin/site-settings", {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const body = (await res.json()) as AdminError
      setError(body.error || "Failed to update site settings")
      return
    }

    setMessage("Site settings updated.")
    await fetchContent()
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white p-6 md:p-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-4xl font-light mb-2">Admin Dashboard</h1>
            <p className="text-white/70 text-sm">Manage all visible website content from here.</p>
          </div>
          <Link href="/" className="text-sm underline">
            Back to site
          </Link>
        </div>

        <section className="border border-white/15 rounded-lg p-4 space-y-3">
          <label className="block text-sm text-white/80">ADMIN_SECRET</label>
          <input
            type="password"
            value={adminSecret}
            onChange={(event) => setAdminSecret(event.target.value)}
            className="w-full rounded bg-black/40 border border-white/20 px-3 py-2"
            placeholder="Paste your ADMIN_SECRET"
          />
          <button
            onClick={() => void fetchContent()}
            className="px-4 py-2 border rounded border-white/20 hover:bg-white/10"
            type="button"
          >
            {loading ? "Loading..." : "Load latest content"}
          </button>
        </section>

        {error ? <p className="text-red-300 text-sm">{error}</p> : null}
        {message ? <p className="text-emerald-300 text-sm">{message}</p> : null}

        <section className="border border-white/15 rounded-lg p-4 space-y-4">
          <h2 className="text-2xl font-light">Site Settings</h2>

          <h3 className="text-lg text-white/90">Navbar</h3>
          <div className="grid md:grid-cols-2 gap-2">
            <input
              value={siteSettings.navbar.brandText}
              onChange={(event) =>
                setSiteSettings((prev) => ({ ...prev, navbar: { ...prev.navbar, brandText: event.target.value } }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Brand text"
            />
            <input
              value={siteSettings.navbar.statusText}
              onChange={(event) =>
                setSiteSettings((prev) => ({ ...prev, navbar: { ...prev.navbar, statusText: event.target.value } }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Status text"
            />
          </div>
          <textarea
            value={navLinksText}
            onChange={(event) => setNavLinksText(event.target.value)}
            className="w-full rounded bg-black/40 border border-white/20 px-3 py-2 min-h-28"
            placeholder={"Navigation links (one per line):\nAbout|#about\nWorks|#works\nContact|#contact"}
          />

          <h3 className="text-lg text-white/90">Hero</h3>
          <div className="grid md:grid-cols-2 gap-2">
            <input
              value={siteSettings.hero.topSectionLabel}
              onChange={(event) =>
                setSiteSettings((prev) => ({ ...prev, hero: { ...prev.hero, topSectionLabel: event.target.value } }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Top section label"
            />
            <input
              value={siteSettings.hero.bottomSectionLabel}
              onChange={(event) =>
                setSiteSettings((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, bottomSectionLabel: event.target.value },
                }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Bottom section label"
            />
            <input
              value={siteSettings.hero.topTitleLine1}
              onChange={(event) =>
                setSiteSettings((prev) => ({ ...prev, hero: { ...prev.hero, topTitleLine1: event.target.value } }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Top title line 1"
            />
            <input
              value={siteSettings.hero.topTitleLine2}
              onChange={(event) =>
                setSiteSettings((prev) => ({ ...prev, hero: { ...prev.hero, topTitleLine2: event.target.value } }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Top title line 2"
            />
            <input
              value={siteSettings.hero.bottomTitleLine1}
              onChange={(event) =>
                setSiteSettings((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, bottomTitleLine1: event.target.value },
                }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Bottom title line 1"
            />
            <input
              value={siteSettings.hero.bottomTitleLine2}
              onChange={(event) =>
                setSiteSettings((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, bottomTitleLine2: event.target.value },
                }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Bottom title line 2"
            />
            <input
              value={siteSettings.hero.centerButtonText}
              onChange={(event) =>
                setSiteSettings((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, centerButtonText: event.target.value },
                }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Center button text"
            />
            <input
              value={siteSettings.hero.scrollLabel}
              onChange={(event) =>
                setSiteSettings((prev) => ({ ...prev, hero: { ...prev.hero, scrollLabel: event.target.value } }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Scroll label"
            />
          </div>

          <h3 className="text-lg text-white/90">Section Headings</h3>
          <div className="grid md:grid-cols-2 gap-2">
            <input
              value={siteSettings.about.sectionLabel}
              onChange={(event) =>
                setSiteSettings((prev) => ({
                  ...prev,
                  about: { ...prev.about, sectionLabel: event.target.value },
                }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="About section label"
            />
            <input
              value={siteSettings.about.heading}
              onChange={(event) =>
                setSiteSettings((prev) => ({ ...prev, about: { ...prev.about, heading: event.target.value } }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="About heading"
            />
            <input
              value={siteSettings.works.sectionLabel}
              onChange={(event) =>
                setSiteSettings((prev) => ({
                  ...prev,
                  works: { ...prev.works, sectionLabel: event.target.value },
                }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Works section label"
            />
            <input
              value={siteSettings.works.heading}
              onChange={(event) =>
                setSiteSettings((prev) => ({ ...prev, works: { ...prev.works, heading: event.target.value } }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Works heading"
            />
            <input
              value={siteSettings.tech.sectionLabel}
              onChange={(event) =>
                setSiteSettings((prev) => ({ ...prev, tech: { ...prev.tech, sectionLabel: event.target.value } }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2 md:col-span-2"
              placeholder="Tech section label"
            />
          </div>

          <h3 className="text-lg text-white/90">Tech Marquee</h3>
          <div className="grid md:grid-cols-2 gap-2">
            <textarea
              value={techPrimaryText}
              onChange={(event) => setTechPrimaryText(event.target.value)}
              className="w-full rounded bg-black/40 border border-white/20 px-3 py-2 min-h-28"
              placeholder="Primary marquee items (one per line)"
            />
            <textarea
              value={techSecondaryText}
              onChange={(event) => setTechSecondaryText(event.target.value)}
              className="w-full rounded bg-black/40 border border-white/20 px-3 py-2 min-h-28"
              placeholder="Secondary marquee items (one per line)"
            />
          </div>

          <h3 className="text-lg text-white/90">Footer</h3>
          <div className="grid md:grid-cols-2 gap-2">
            <input
              value={siteSettings.footer.ctaPrefix}
              onChange={(event) =>
                setSiteSettings((prev) => ({ ...prev, footer: { ...prev.footer, ctaPrefix: event.target.value } }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="CTA prefix"
            />
            <input
              value={siteSettings.footer.ctaAccent}
              onChange={(event) =>
                setSiteSettings((prev) => ({ ...prev, footer: { ...prev.footer, ctaAccent: event.target.value } }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="CTA accent"
            />
            <input
              value={siteSettings.footer.email}
              onChange={(event) =>
                setSiteSettings((prev) => ({ ...prev, footer: { ...prev.footer, email: event.target.value } }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Contact email"
            />
            <input
              value={siteSettings.footer.localTimeLabel}
              onChange={(event) =>
                setSiteSettings((prev) => ({
                  ...prev,
                  footer: { ...prev.footer, localTimeLabel: event.target.value },
                }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Local time label"
            />
            <input
              value={siteSettings.footer.copyrightPrefix}
              onChange={(event) =>
                setSiteSettings((prev) => ({
                  ...prev,
                  footer: { ...prev.footer, copyrightPrefix: event.target.value },
                }))
              }
              className="rounded bg-black/40 border border-white/20 px-3 py-2 md:col-span-2"
              placeholder="Copyright prefix"
            />
          </div>
          <textarea
            value={socialLinksText}
            onChange={(event) => setSocialLinksText(event.target.value)}
            className="w-full rounded bg-black/40 border border-white/20 px-3 py-2 min-h-24"
            placeholder={"Footer social links (one per line):\nLinkedIn|https://...\nGitHub|https://..."}
          />

          <button
            onClick={() => void saveSiteSettings()}
            className="px-4 py-2 border rounded border-white/20 hover:bg-white/10"
            type="button"
          >
            Save Site Settings
          </button>
        </section>

        <section className="border border-white/15 rounded-lg p-4 space-y-4">
          <h2 className="text-2xl font-light">Projects</h2>
          <div className="grid md:grid-cols-4 gap-2">
            <input
              value={newProject.title}
              onChange={(event) => setNewProject((prev) => ({ ...prev, title: event.target.value }))}
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Title"
            />
            <input
              value={newProject.year}
              onChange={(event) => setNewProject((prev) => ({ ...prev, year: event.target.value }))}
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Year"
            />
            <input
              value={newProject.image}
              onChange={(event) => setNewProject((prev) => ({ ...prev, image: event.target.value }))}
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Image URL or /public path"
            />
            <input
              value={newProject.tags}
              onChange={(event) => setNewProject((prev) => ({ ...prev, tags: event.target.value }))}
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Tags: React, Next.js"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="inline-flex items-center gap-2 border border-white/20 rounded px-3 py-2 cursor-pointer hover:bg-white/10">
              <span>{uploadingTarget === "new" ? "Uploading..." : "Upload from computer"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (!file) return
                  void uploadProjectImage(file, "new")
                  event.currentTarget.value = ""
                }}
              />
            </label>
            {newProject.image ? <span className="text-white/60 truncate max-w-[28rem]">{newProject.image}</span> : null}
          </div>
          <button
            onClick={() => void createProject()}
            className="px-4 py-2 border rounded border-white/20 hover:bg-white/10"
            type="button"
          >
            Add Project
          </button>

          <div className="space-y-3">
            {projects.map((project, index) => {
              const key = project.id || `${project.title}-${project.year}-${index}`
              return (
                <div key={key} className="border border-white/10 rounded p-3 space-y-2">
                  <div className="grid md:grid-cols-4 gap-2">
                    <input
                      value={project.title}
                      onChange={(event) =>
                        setProjects((prev) =>
                          prev.map((item, itemIndex) => (itemIndex === index ? { ...item, title: event.target.value } : item))
                        )
                      }
                      className="rounded bg-black/40 border border-white/20 px-3 py-2"
                    />
                    <input
                      value={project.year}
                      onChange={(event) =>
                        setProjects((prev) =>
                          prev.map((item, itemIndex) => (itemIndex === index ? { ...item, year: event.target.value } : item))
                        )
                      }
                      className="rounded bg-black/40 border border-white/20 px-3 py-2"
                    />
                    <input
                      value={project.image}
                      onChange={(event) =>
                        setProjects((prev) =>
                          prev.map((item, itemIndex) => (itemIndex === index ? { ...item, image: event.target.value } : item))
                        )
                      }
                      className="rounded bg-black/40 border border-white/20 px-3 py-2"
                    />
                    <input
                      value={projectTagsDrafts[key] ?? project.tags.join(", ")}
                      onChange={(event) =>
                        setProjectTagsDrafts((prev) => ({
                          ...prev,
                          [key]: event.target.value,
                        }))
                      }
                      className="rounded bg-black/40 border border-white/20 px-3 py-2"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <label className="inline-flex items-center gap-2 border border-white/20 rounded px-3 py-2 cursor-pointer hover:bg-white/10">
                      <span>
                        {uploadingTarget === key ? "Uploading..." : "Upload image from computer"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) => {
                          const file = event.target.files?.[0]
                          if (!file) return
                          void uploadProjectImage(file, {
                            index,
                            id: project.id,
                            title: project.title,
                            year: project.year,
                          })
                          event.currentTarget.value = ""
                        }}
                      />
                    </label>
                    {project.image ? <span className="text-white/60 truncate max-w-[28rem]">{project.image}</span> : null}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => void updateProject(project, index)}
                      className="px-3 py-1 border rounded border-white/20 hover:bg-white/10"
                      type="button"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => void deleteProject(project.id)}
                      className="px-3 py-1 border rounded border-red-300/40 text-red-200 hover:bg-red-300/10"
                      type="button"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="border border-white/15 rounded-lg p-4 space-y-4">
          <h2 className="text-2xl font-light">Statements</h2>
          <div className="grid md:grid-cols-5 gap-2">
            <input
              value={newStatement.statement}
              onChange={(event) => setNewStatement((prev) => ({ ...prev, statement: event.target.value }))}
              className="rounded bg-black/40 border border-white/20 px-3 py-2 md:col-span-4"
              placeholder="Statement text"
            />
            <input
              value={newStatement.order}
              onChange={(event) => setNewStatement((prev) => ({ ...prev, order: event.target.value }))}
              className="rounded bg-black/40 border border-white/20 px-3 py-2"
              placeholder="Order"
              type="number"
            />
          </div>
          <button
            onClick={() => void createStatement()}
            className="px-4 py-2 border rounded border-white/20 hover:bg-white/10"
            type="button"
          >
            Add Statement
          </button>

          <div className="space-y-3">
            {statements.map((statement, index) => {
              const key = statement.id || `${statement.order}-${index}`
              return (
                <div key={key} className="border border-white/10 rounded p-3 space-y-2">
                  <div className="grid md:grid-cols-5 gap-2">
                    <input
                      value={statement.statement}
                      onChange={(event) =>
                        setStatements((prev) =>
                          prev.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, statement: event.target.value } : item
                          )
                        )
                      }
                      className="rounded bg-black/40 border border-white/20 px-3 py-2 md:col-span-4"
                    />
                    <input
                      value={statement.order}
                      onChange={(event) =>
                        setStatements((prev) =>
                          prev.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, order: Number(event.target.value) } : item
                          )
                        )
                      }
                      className="rounded bg-black/40 border border-white/20 px-3 py-2"
                      type="number"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => void updateStatement(statement)}
                      className="px-3 py-1 border rounded border-white/20 hover:bg-white/10"
                      type="button"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => void deleteStatement(statement.id)}
                      className="px-3 py-1 border rounded border-red-300/40 text-red-200 hover:bg-red-300/10"
                      type="button"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}
