'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/providers/AuthProvider'
import { Homepage } from '@/components/Homepage'
import { PublicHeader } from '@/components/PublicHeader'
import { Header } from '@/components/Header'
import axios from 'axios'

interface Course {
  id: string;
  // Add other properties from your Course type here
}

export default function Page() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [courses, setCourses] = useState([])

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get('https://roshan-sodl.onrender.com/api/courses/')
        setCourses(res.data)
      } catch (error) {
        console.error('Failed to fetch courses:', error)
      }
    }

    fetchCourses()
  }, [])

  const handleLoginClick = () => {
    router.push('/login')
  }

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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {user ? (
        <Header currentView="homepage" onViewChange={() => {}} />
      ) : (
        <PublicHeader onLoginClick={handleLoginClick} />
      )}

      <Homepage
        courses={courses}
        onCourseSelect={handleCourseSelect}
        onEnrollClick={handleEnrollClick}
        onLoginClick={handleLoginClick}
      />
    </div>
  )
}
