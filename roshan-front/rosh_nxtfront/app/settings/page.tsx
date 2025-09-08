'use client'

import { Settings } from '@/components/Settings'
import { Header } from '@/components/Header'
import { useAuth } from '@/components/providers/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function SettingsPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login?redirect=/settings')
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-background">
      <Header currentView="settings" onViewChange={() => {}} />
      <main className="container mx-auto px-4 py-8">
        <Settings />
      </main>
    </div>
  )
}
