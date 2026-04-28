"use client"

import Link from "next/link"

export default function Admin() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#050505] text-white p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-4xl font-light mb-6">Admin</h1>
        <p className="mb-4 text-muted-foreground">This is a lightweight admin entry page. The full admin UI is not yet implemented here.</p>

        <div className="space-y-4">
          <p>
            To manage site content immediately, open your Supabase project dashboard (Data Editor) where the
            project's `projects` and `statements` tables live.
          </p>

          <a
            href="https://app.supabase.com"
            target="_blank"
            rel="noreferrer"
            className="inline-block px-4 py-2 border rounded border-white/20 hover:bg-white/5"
          >
            Open Supabase Dashboard
          </a>

          <p className="pt-6 text-sm text-muted-foreground">
            If you want a full in-app admin panel to edit content from this site, I can implement a protected admin
            interface that uses Supabase Auth and safe server-side write endpoints. Would you like me to build that now?
          </p>

          <Link href="/" className="text-sm underline mt-4 inline-block">
            Back to site
          </Link>
        </div>
      </div>
    </main>
  )
}
