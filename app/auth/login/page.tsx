'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, Suspense } from 'react'

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/admin'

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.push(redirect)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-black p-6">
      <div className="w-full max-w-md">
        <div className="border border-white/10 bg-black p-8">
          <h1 className="mb-2 text-2xl font-light tracking-wider text-white">ADMIN LOGIN</h1>
          <p className="mb-8 text-sm text-white/50">Enter your credentials to access the dashboard</p>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="email" className="mb-2 block text-xs uppercase tracking-wider text-white/70">
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="admin@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-white/20 bg-transparent px-4 py-3 text-white placeholder:text-white/30 focus:border-white focus:outline-none"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="mb-2 block text-xs uppercase tracking-wider text-white/70">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-white/20 bg-transparent px-4 py-3 text-white placeholder:text-white/30 focus:border-white focus:outline-none"
              />
            </div>
            
            {error && (
              <p className="text-sm text-red-400">{error}</p>
            )}
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full border border-white bg-white px-4 py-3 text-sm font-medium uppercase tracking-wider text-black transition-all hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <a href="/" className="text-sm text-white/50 hover:text-white">
              Back to site
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen w-full items-center justify-center bg-black">
        <div className="text-white/50">Loading...</div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
