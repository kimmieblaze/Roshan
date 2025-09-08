'use client'

import { useAuth } from '@/components/providers/AuthProvider'
import { CourseCatalog } from '@/components/CourseCatalog'
import { SmartHeader } from '@/components/SmartHeader'
import { useRouter } from 'next/navigation'

interface Course {
  id: string;
  // Add other properties from your Course type here
}

export default function CoursesPage() {
  const { user } = useAuth()
  const router = useRouter()

  const handleCourseSelect = (course: Course) => {
    router.push(`/courses/${course.id}`)
  }

  const handleEnrollClick = (courseId: string) => {
    if (!user) {
      router.push(`/login?redirect=/courses/${courseId}`)
      return
    }
    router.push(`/courses/${courseId}`)
  }

  return (
    <div className="min-h-screen bg-background">
      <SmartHeader currentView="courses" onViewChange={() => {}} />

      <main className="container mx-auto px-4 py-8">
        <CourseCatalog
          onCourseSelect={handleCourseSelect}
          onEnroll={handleEnrollClick}
        />
      </main>
    </div>
  )
}
