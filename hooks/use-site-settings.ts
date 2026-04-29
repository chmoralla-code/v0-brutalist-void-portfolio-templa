"use client"

import { useEffect, useState } from "react"
import { defaultSiteSettings, normalizeSiteSettings, type SiteSettings } from "@/lib/site-settings"

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings)

  useEffect(() => {
    let active = true

    const loadSiteSettings = async () => {
      try {
        const response = await fetch("/api/site-settings", { cache: "no-store" })
        if (!response.ok) return
        const data = await response.json()
        if (active) {
          setSettings(normalizeSiteSettings(data))
        }
      } catch {
        // Keep default settings if request fails.
      }
    }

    void loadSiteSettings()

    return () => {
      active = false
    }
  }, [])

  return settings
}
