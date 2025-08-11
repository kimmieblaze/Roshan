'use client'

import { useAuth } from '@/components/providers/AuthProvider'
import { AuthForm } from '@/components/AuthForm'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'

export default function LoginPage() {
  const { user, login, register, isLoading } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect')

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
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <AuthForm 
        onLogin={handleLogin} 
        onRegister={handleRegister}
      />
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