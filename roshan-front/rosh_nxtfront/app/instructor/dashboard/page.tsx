'use client'

import { InstructorDashboard } from '@/components/InstructorDashboard'
import { InstructorHeader } from '@/components/instructordhed'
import { useAuth } from '@/components/providers/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function InstructorDashboardPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && (!user || !user.can_instruct)) {
      router.push('/login?redirect=/instructor/dashboard')
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>
  }

  if (!user || !user.can_instruct) return null

  return (
    <div className="min-h-screen bg-background">
      <InstructorHeader currentView="instructor" onViewChange={() => {}} />
      <main className="container mx-auto px-4 py-8">
        <InstructorDashboard user={user} />
      </main>
    </div>
  )
}
