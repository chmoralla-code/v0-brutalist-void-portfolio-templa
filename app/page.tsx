import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { About } from "@/components/about"
import { Works } from "@/components/works"
import { TechMarquee } from "@/components/tech-marquee"
import { Footer } from "@/components/footer"
import { CustomCursor } from "@/components/custom-cursor"
import { SmoothScroll } from "@/components/smooth-scroll"
import { SectionBlend } from "@/components/section-blend"
import {
  getHeroContent,
  getAboutContent,
  getProjects,
  getTechItems,
  getFooterContent,
  getNavLinks,
} from "@/lib/data"

export default async function Home() {
  const [heroContent, aboutData, projects, techItems, footerData, navLinks] = await Promise.all([
    getHeroContent(),
    getAboutContent(),
    getProjects(),
    getTechItems(),
    getFooterContent(),
    getNavLinks(),
  ])

  return (
    <SmoothScroll>
      <CustomCursor />
      <Navbar links={navLinks} />
      <main>
        <Hero content={heroContent} />
        <SectionBlend />
        <About content={aboutData.content} statements={aboutData.statements} />
        <Works projects={projects} />
        <TechMarquee items={techItems} />
        <Footer content={footerData.content} socialLinks={footerData.socialLinks} />
      </main>
    </SmoothScroll>
  )
}
