'use client'

import { useAuth } from '@/components/providers/AuthProvider'
import { Schedule } from '@/components/Schedule'
import { Header } from '@/components/Header'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function SchedulePage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login?redirect=/schedule')
    }
  }, [user, isLoading, router])

  const handleCourseClick = (courseId: string) => {
    router.push(`/courses/${courseId}`)
  }

  const handleEnrollClick = (courseId: string) => {
    router.push(`/courses/${courseId}`)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-background">
      <Header currentView="schedule" onViewChange={() => {}} />
      
      <main className="container mx-auto px-4 py-8">
        <Schedule 
          onCourseClick={handleCourseClick}
          onEnroll={handleEnrollClick}
        />
      </main>
    </div>
  )
}
