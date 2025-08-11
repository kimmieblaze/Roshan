'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import axios from 'axios'

import { useAuth } from '@/components/providers/AuthProvider'
import { CourseDetail } from '@/components/CourseDetail'
import { EnrollmentFlow } from '@/components/EnrollmentFlow'
import { Header } from '@/components/Header'

interface Course {
  id: string
  title: string
  description: string
  instructor_name: string
  duration: string
  student_count: number
  average_rating: number
  price: number
  category_name: string
  image: string
  start_date: string
  end_date: string
  schedule: string
  prerequisites_list?: string[]
  instructor: {
    id: number
    full_name: string
    bio?: string
    avatar?: string
  }
  category: {
    id: number
    name: string
    description?: string
  }
  reviews: Array<{
    id: number
    rating: number
    comment: string
    created_at: string
    student_name: string
  }>
  periods: Array<{
    id: number
    name: string
    start_time: string
    end_time: string
    days_of_week: string
    max_students: number
    enrolled_count: number
    is_full: boolean
  }>
}

export default function CourseDetailPage() {
  const { user } = useAuth()
  const router = useRouter()
  const params = useParams()
  const courseId = typeof params?.id === 'string' ? params.id : ''

  const [course, setCourse] = useState<Course | null>(null)
  const [loading, setLoading] = useState(true)
  const [enrollmentModalOpen, setEnrollmentModalOpen] = useState(false)

  useEffect(() => {
    if (!courseId) return

    const fetchCourse = async () => {
      try {
        const response = await axios.get(`http://127.0.0.1:8000/api/courses/${courseId}/`)
        setCourse(response.data)
      } catch (error) {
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

  const handleEnrollmentComplete = (periodId: string) => {
    toast.success(`Successfully enrolled in ${course?.title}! Check your email for course details.`)
    setEnrollmentModalOpen(false)
    router.push('/dashboard')
  }

  if (loading) {
    return <div className="p-4 text-center text-gray-500">Loading course details...</div>
  }

  if (!course) {
    return <div className="p-4 text-center text-red-500">Course not found.</div>
  }

  return (
    <div className="space-y-4">
      <Header title={course.title} onBack={handleBack} />
      <CourseDetail course={course} />
      <button
        onClick={handleEnrollClick}
        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
      >
        Enroll Now
      </button>
      {enrollmentModalOpen && (
        <EnrollmentFlow
          course={course}
          onComplete={handleEnrollmentComplete}
          onCancel={() => setEnrollmentModalOpen(false)}
        />
      )}
    </div>
  )
}
