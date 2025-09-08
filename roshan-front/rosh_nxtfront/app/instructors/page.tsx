'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Header } from '@/components/Header'
import { PublicHeader } from '@/components/PublicHeader'
import { useAuth } from '@/components/providers/AuthProvider'
import {
  BookOpen,
  Users,
  Award,
  ExternalLink,
  Github,
  Linkedin,
  MapPin,
  Calendar,
  GraduationCap
} from 'lucide-react'
import { apiService } from '@/lib/api'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface Instructor {
  id: number
  full_name: string
  bio: string
  avatar: string
  instructor_specialties: string
  years_experience: number
  course_count: number
  student_count: number
  date_joined: string
  github_url?: string
  linkedin_url?: string
}

export default function InstructorsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [instructors, setInstructors] = useState<Instructor[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInstructors()
  }, [])

  const fetchInstructors = async () => {
    try {
      const response = await apiService.getAllInstructors()
      if (response.error) throw new Error(response.error)
      setInstructors(response.data || [])
    } catch (error) {
      toast.error('Failed to load instructors')
      console.error('Error fetching instructors:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        {user ? (
          <Header currentView="instructors" onViewChange={() => {}} />
        ) : (
          <PublicHeader onLoginClick={() => router.push('/login')} />
        )}
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading instructors...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {user ? (
        <Header currentView="instructors" onViewChange={() => {}} />
      ) : (
        <PublicHeader onLoginClick={() => router.push('/login')} />
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center space-y-4 mb-12">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <GraduationCap className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Meet Our Expert Instructors</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Learn from industry professionals who bring real-world experience and passion for teaching
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardContent className="p-6 text-center">
              <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{instructors.length}</div>
              <div className="text-sm text-muted-foreground">Expert Instructors</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <BookOpen className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {instructors.reduce((sum, instructor) => sum + instructor.course_count, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Total Courses</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Award className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {instructors.reduce((sum, instructor) => sum + instructor.student_count, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Students Taught</div>
            </CardContent>
          </Card>
        </div>

        {/* Instructors Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {instructors.map((instructor) => (
            <Card key={instructor.id} className="group hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="text-center space-y-4">
                  {/* Avatar */}
                  <Avatar className="h-20 w-20 mx-auto">
                    <AvatarImage src={instructor.avatar} alt={instructor.full_name} />
                    <AvatarFallback className="text-lg">
                      {instructor.full_name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>

                  {/* Name and Experience */}
                  <div>
                    <h3 className="text-xl font-semibold mb-1">{instructor.full_name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      {instructor.years_experience} years of experience
                    </p>
                  </div>

                  {/* Bio */}
                  <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                    {instructor.bio}
                  </p>

                  {/* Specialties */}
                  <div className="flex flex-wrap gap-1 justify-center">
                    {instructor.instructor_specialties?.split(',').slice(0, 3).map((specialty, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {specialty.trim()}
                      </Badge>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="flex justify-center gap-6 text-sm">
                    <div className="text-center">
                      <div className="font-medium">{instructor.course_count}</div>
                      <div className="text-muted-foreground text-xs">Courses</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">{instructor.student_count}</div>
                      <div className="text-muted-foreground text-xs">Students</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">{new Date(instructor.date_joined).getFullYear()}</div>
                      <div className="text-muted-foreground text-xs">Since</div>
                    </div>
                  </div>

                  {/* Social Links */}
                  <div className="flex justify-center gap-2">
                    {instructor.github_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a
                          href={instructor.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1"
                        >
                          <Github className="h-3 w-3" />
                        </a>
                      </Button>
                    )}
                    {instructor.linkedin_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a
                          href={instructor.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1"
                        >
                          <Linkedin className="h-3 w-3" />
                        </a>
                      </Button>
                    )}
                  </div>

                  {/* View Profile Button */}
                  <Button
                    className="w-full"
                    onClick={() => router.push(`/instructor/${instructor.id}`)}
                  >
                    View Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {instructors.length === 0 && (
          <div className="text-center py-12">
            <GraduationCap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Instructors Found</h3>
            <p className="text-muted-foreground">Check back soon for our expert instructors</p>
          </div>
        )}

        {/* Call to Action */}
        <div className="mt-16 text-center space-y-4">
          <h2 className="text-2xl font-bold">Want to Become an Instructor?</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Join our team of expert instructors and share your knowledge with students worldwide
          </p>
          <Button size="lg" onClick={() => router.push('/instructor/apply')}>
            Apply to Teach
          </Button>
        </div>
      </div>
    </div>
  )
}
