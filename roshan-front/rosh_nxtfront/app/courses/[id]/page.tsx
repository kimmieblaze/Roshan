'use client'

import { useAuth } from '@/components/providers/AuthProvider'
import { CourseDetail } from '@/components/CourseDetail'
import { EnrollmentFlow } from '@/components/EnrollmentFlow'
import { SmartHeader } from '@/components/SmartHeader'
import { useRouter } from 'next/navigation'
import { useEffect, useState, use } from 'react'
import { toast } from 'sonner'
import axios from 'axios'

interface CourseDetailPageProps {
  params: { id?: string } | Promise<{ id?: string }>
}

interface Course {
  id: string
  title: string
  description: string
  instructor_name: string
  duration: string
  image: string
  start_date: string
  end_date: string
  price: number
  // Add other fields as needed
}


export default function CourseDetailPage({ params }: CourseDetailPageProps) {
  const resolvedParams = use(params)
  const courseId = resolvedParams?.id || ''

  const { user } = useAuth()
  const router = useRouter()
  const [course, setCourse] = useState<Course | null>(null)

  const [loading, setLoading] = useState(true)
  const [enrollmentModalOpen, setEnrollmentModalOpen] = useState(false)

  useEffect(() => {
    if (!courseId) return

    const fetchCourse = async () => {
      try {
        const response = await axios.get(`https://roshan-sodl.onrender.com/api/courses/${courseId}/`)
        setCourse(response.data)
      } catch {
        toast.error('Failed to load course details')
        router.push('/courses')
      } finally {
        setLoading(false)
      }
    }

    fetchCourse()
  }, [courseId, router])

  const handleBack = () => {
    router.back()
  }

  const handleEnrollClick = () => {
    if (!user) {
      router.push(`/login?redirect=/courses/${courseId}`)
      return
    }
    setEnrollmentModalOpen(true)
  }

  const handleEnrollmentComplete = () => {
    toast.success(`Successfully enrolled in ${course?.title}! Check your email for course details.`)
    setEnrollmentModalOpen(false)
    router.push('/dashboard')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Loading course details...</span>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-500 mb-2">Course not found</h2>
          <p className="text-muted-foreground mb-4">The course youre looking for doesnt exist.</p>
          <button
            onClick={() => router.push('/courses')}
            className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
          >
            Back to Courses
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <SmartHeader currentView="courses" onViewChange={() => {}} />

      <main className="container mx-auto px-4 py-8">
        <CourseDetail
          course={course}
          onBack={handleBack}
          onEnroll={handleEnrollClick}
        />

        {enrollmentModalOpen && (
          <EnrollmentFlow
            course={course}
            onComplete={handleEnrollmentComplete}
            onCancel={() => setEnrollmentModalOpen(false)}
          />
        )}
      </main>
    </div>
  )
}
