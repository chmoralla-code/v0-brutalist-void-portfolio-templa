export type NavLink = {
  label: string
  href: string
}

export type SocialLink = {
  label: string
  href: string
}

export type SiteSettings = {
  navbar: {
    brandText: string
    statusText: string
    links: NavLink[]
  }
  hero: {
    topSectionLabel: string
    topTitleLine1: string
    topTitleLine2: string
    centerButtonText: string
    bottomSectionLabel: string
    bottomTitleLine1: string
    bottomTitleLine2: string
    scrollLabel: string
  }
  about: {
    sectionLabel: string
    heading: string
  }
  works: {
    sectionLabel: string
    heading: string
  }
  tech: {
    sectionLabel: string
    primaryItems: string[]
    secondaryItems: string[]
  }
  footer: {
    ctaPrefix: string
    ctaAccent: string
    email: string
    socialLinks: SocialLink[]
    localTimeLabel: string
    copyrightPrefix: string
  }
}

export const defaultSiteSettings: SiteSettings = {
  navbar: {
    brandText: "PORTFOLIO",
    statusText: "AVAILABLE FOR WORK",
    links: [
      { label: "About", href: "#about" },
      { label: "Works", href: "#works" },
      { label: "Contact", href: "#contact" },
    ],
  },
  hero: {
    topSectionLabel: "01 — DISCIPLINE",
    topTitleLine1: "SYSTEM",
    topTitleLine2: "ARCHITECT",
    centerButtonText: "Initialize",
    bottomSectionLabel: "02 — CRAFT",
    bottomTitleLine1: "INTERFACE",
    bottomTitleLine2: "DESIGNER",
    scrollLabel: "Scroll",
  },
  about: {
    sectionLabel: "03 — PHILOSOPHY",
    heading: "Stream of Consciousness",
  },
  works: {
    sectionLabel: "04 — SELECTED WORKS",
    heading: "The Distortion Gallery",
  },
  tech: {
    sectionLabel: "05 — TECHNICAL ARSENAL",
    primaryItems: [
      "NEXT.JS",
      "REACT",
      "TYPESCRIPT",
      "PYTHON",
      "PYTORCH",
      "LATENCY",
      "INTUITION",
      "OPENAI",
      "EMPATHY",
      "WEBGL",
      "NODE.JS",
      "PRECISION",
    ],
    secondaryItems: [
      "ARCHITECTURE",
      "SYSTEMS",
      "INTERFACES",
      "ALGORITHMS",
      "EMERGENCE",
      "COGNITION",
      "SYNTHESIS",
      "VELOCITY",
      "ENTROPY",
      "FLUX",
      "AXIOM",
      "TENSOR",
    ],
  },
  footer: {
    ctaPrefix: "Let's",
    ctaAccent: "Collaborate",
    email: "hello@example.com",
    socialLinks: [
      { label: "LinkedIn", href: "#" },
      { label: "GitHub", href: "#" },
      { label: "Twitter", href: "#" },
    ],
    localTimeLabel: "LOCAL TIME",
    copyrightPrefix: "©",
  },
}

function asString(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback
}

function normalizeLinks(value: unknown, fallback: NavLink[]): NavLink[] {
  if (!Array.isArray(value)) return fallback
  const links = value
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null
      const label = asString((entry as { label?: unknown }).label, "")
      const href = asString((entry as { href?: unknown }).href, "")
      if (!label || !href) return null
      return { label, href }
    })
    .filter(Boolean) as NavLink[]
  return links.length > 0 ? links : fallback
}

function normalizeStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback
  const items = value.map((item) => (typeof item === "string" ? item.trim() : "")).filter(Boolean)
  return items.length > 0 ? items : fallback
}

export function normalizeSiteSettings(input: unknown): SiteSettings {
  const data = input && typeof input === "object" ? (input as Partial<SiteSettings>) : {}

  return {
    navbar: {
      brandText: asString(data.navbar?.brandText, defaultSiteSettings.navbar.brandText),
      statusText: asString(data.navbar?.statusText, defaultSiteSettings.navbar.statusText),
      links: normalizeLinks(data.navbar?.links, defaultSiteSettings.navbar.links),
    },
    hero: {
      topSectionLabel: asString(data.hero?.topSectionLabel, defaultSiteSettings.hero.topSectionLabel),
      topTitleLine1: asString(data.hero?.topTitleLine1, defaultSiteSettings.hero.topTitleLine1),
      topTitleLine2: asString(data.hero?.topTitleLine2, defaultSiteSettings.hero.topTitleLine2),
      centerButtonText: asString(data.hero?.centerButtonText, defaultSiteSettings.hero.centerButtonText),
      bottomSectionLabel: asString(data.hero?.bottomSectionLabel, defaultSiteSettings.hero.bottomSectionLabel),
      bottomTitleLine1: asString(data.hero?.bottomTitleLine1, defaultSiteSettings.hero.bottomTitleLine1),
      bottomTitleLine2: asString(data.hero?.bottomTitleLine2, defaultSiteSettings.hero.bottomTitleLine2),
      scrollLabel: asString(data.hero?.scrollLabel, defaultSiteSettings.hero.scrollLabel),
    },
    about: {
      sectionLabel: asString(data.about?.sectionLabel, defaultSiteSettings.about.sectionLabel),
      heading: asString(data.about?.heading, defaultSiteSettings.about.heading),
    },
    works: {
      sectionLabel: asString(data.works?.sectionLabel, defaultSiteSettings.works.sectionLabel),
      heading: asString(data.works?.heading, defaultSiteSettings.works.heading),
    },
    tech: {
      sectionLabel: asString(data.tech?.sectionLabel, defaultSiteSettings.tech.sectionLabel),
      primaryItems: normalizeStringArray(data.tech?.primaryItems, defaultSiteSettings.tech.primaryItems),
      secondaryItems: normalizeStringArray(data.tech?.secondaryItems, defaultSiteSettings.tech.secondaryItems),
    },
    footer: {
      ctaPrefix: asString(data.footer?.ctaPrefix, defaultSiteSettings.footer.ctaPrefix),
      ctaAccent: asString(data.footer?.ctaAccent, defaultSiteSettings.footer.ctaAccent),
      email: asString(data.footer?.email, defaultSiteSettings.footer.email),
      socialLinks: normalizeLinks(data.footer?.socialLinks, defaultSiteSettings.footer.socialLinks),
      localTimeLabel: asString(data.footer?.localTimeLabel, defaultSiteSettings.footer.localTimeLabel),
      copyrightPrefix: asString(data.footer?.copyrightPrefix, defaultSiteSettings.footer.copyrightPrefix),
    },
  }
}
