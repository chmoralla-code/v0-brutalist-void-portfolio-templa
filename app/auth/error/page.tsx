import Link from 'next/link'

export default function AuthErrorPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-black p-6">
      <div className="w-full max-w-md text-center">
        <div className="border border-white/10 bg-black p-8">
          <h1 className="mb-4 text-2xl font-light tracking-wider text-white">Authentication Error</h1>
          <p className="mb-8 text-white/50">
            Something went wrong during authentication. Please try again.
          </p>
          <Link
            href="/auth/login"
            className="inline-block border border-white bg-white px-6 py-3 text-sm font-medium uppercase tracking-wider text-black transition-all hover:bg-transparent hover:text-white"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  )
}
