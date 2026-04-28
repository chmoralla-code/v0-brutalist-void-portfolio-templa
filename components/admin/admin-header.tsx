'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { LogOut, ExternalLink } from 'lucide-react'
import type { User } from '@supabase/supabase-js'

export function AdminHeader({ user }: { user: User }) {
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-white/10 px-8">
      <div>
        <h2 className="text-sm text-white/50">Welcome back</h2>
        <p className="text-white">{user.email}</p>
      </div>
      <div className="flex items-center gap-4">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-white/60 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" />
          View Site
        </a>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 text-sm text-white/60 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </header>
  )
}
