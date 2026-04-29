"use client"

import { useRef, useEffect, useState } from "react"
import { motion, useScroll, useTransform, useSpring } from "framer-motion"
import { useSiteSettings } from "@/hooks/use-site-settings"

const fallbackStatements = [
  "I build products that think alongside humans.",
  "Design systems that adapt and evolve.",
  "Interfaces should feel inevitable.",
  "Every interaction is a conversation.",
  "Code is just crystallized thought.",
]

export function About() {
  const containerRef = useRef<HTMLElement>(null)
  const [statements, setStatements] = useState<string[]>(fallbackStatements)
  const { about } = useSiteSettings()

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  useEffect(() => {
    const fetchStatements = async () => {
      try {
        const response = await fetch("/api/statements")
        if (response.ok) {
          const data = await response.json()
          // Extract statement text and sort by order
          if (data && data.length > 0) {
            const stmts = data
              .sort((a: any, b: any) => (a.order || 0) - (b.order || 0))
              .map((item: any) => item.statement)
            setStatements(stmts)
          }
        }
      } catch (error) {
        console.warn("Failed to fetch statements from Supabase, using fallback data", error)
      } finally {
        // Keep current statements.
      }
    }

    fetchStatements()
  }, [])

  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-100%"])
  const smoothX = useSpring(x, { stiffness: 100, damping: 30 })

  return (
    <section id="about" ref={containerRef} className="relative py-32 overflow-hidden md:py-0">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="px-8 md:px-12 mb-0 py-20"
      >
        <p className="font-mono text-xs tracking-[0.3em] text-muted-foreground mb-4">{about.sectionLabel}</p>
        <h2 className="font-sans text-3xl md:text-5xl font-light italic">{about.heading}</h2>
      </motion.div>

      {/* Horizontal Scroll Container */}
      <div className="relative flex items-center overflow-hidden py-0 gap-0 h-16">
        <motion.div style={{ x: smoothX }} className="flex gap-16 md:gap-24 px-8 md:px-12 whitespace-nowrap">
          {statements.map((statement, index) => (
            <motion.p
              key={index}
              className="text-4xl md:text-6xl lg:text-7xl font-sans font-light tracking-tight text-white/90"
              style={{
                WebkitTextStroke: index % 2 === 0 ? "none" : "1px rgba(255,255,255,0.3)",
                color: index % 2 === 0 ? "inherit" : "transparent",
              }}
            >
              {statement}
            </motion.p>
          ))}
        </motion.div>
      </div>

      {/* Decorative Line */}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="mt-16 mx-8 md:mx-12 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent origin-left"
      />
    </section>
  )
}
