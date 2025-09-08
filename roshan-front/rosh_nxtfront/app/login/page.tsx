'use client'

import { useAuth } from '@/components/providers/AuthProvider'
import { AuthForm } from '@/components/AuthForm'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Suspense, useEffect } from 'react'

// Main page renders a client component wrapped in Suspense
export default function LoginPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LoginFormWrapper />
    </Suspense>
  )
}

// Component that uses useSearchParams safely
function LoginFormWrapper() {
  const { user, login, register, isLoading } = useAuth()
  const router = useRouter()
  const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
  const redirect = searchParams?.get('redirect')

  useEffect(() => {
    if (user && !isLoading) {
      router.push(redirect || '/dashboard')
    }
  }, [user, isLoading, router, redirect])

  const handleLogin = async (email: string, password: string) => {
    await login(email, password)
  }

  const handleRegister = async (name: string, email: string, password: string) => {
    await register(name, email, password)
  }

  if (user) {
    return <Loading />
  }

  return (
    <div className="min-h-screen">
      <AuthForm onLogin={handleLogin} onRegister={handleRegister} />
      <div className="fixed top-4 left-4">
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Back to Homepage
        </Link>
      </div>
    </div>
  )
}

// Simple loading spinner
function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  )
}
