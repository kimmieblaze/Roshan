'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import {
  BookOpen,
  Users,
  Award,
  Calendar,
  Plus,
  Clock,
  CheckCircle,
  TrendingUp,
  GraduationCap
} from 'lucide-react'
import { apiService } from '@/lib/api'
import { toast } from 'sonner'

interface InstructorProfileProps {
  instructorId: string
}

export function InstructorProfile({ instructorId }: InstructorProfileProps) {
  const [instructor, setInstructor] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInstructorProfile()
  }, [instructorId])

  const fetchInstructorProfile = async () => {
    try {
      const response = await apiService.getInstructorProfile(instructorId)
      if (response.error) throw new Error(response.error)
      setInstructor(response.data)
    } catch (error) {
      toast.error('Failed to load instructor profile')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Loading...</div>
  if (!instructor) return <div>Instructor not found</div>

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-8">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 rounded-full overflow-hidden">
            <img
              src={instructor.avatar}
              alt={instructor.full_name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{instructor.full_name}</h1>
            <p className="text-lg text-muted-foreground mb-4">{instructor.bio}</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <BookOpen className="h-4 w-4" />
                <span>{instructor.course_count} Courses</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>{instructor.student_count} Students Taught</span>
              </div>
              <div className="flex items-center gap-1">
                <Award className="h-4 w-4" />
                <span>{instructor.years_experience} Years Experience</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specialties */}
      {instructor.instructor_specialties && (
        <Card>
          <CardHeader>
            <CardTitle>Specialties</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {instructor.instructor_specialties.split(',').map((specialty: string, index: number) => (
                <Badge key={index} variant="secondary">
                  {specialty.trim()}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Contact & Links */}
      <Card>
        <CardHeader>
          <CardTitle>Connect</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {instructor.github_url && (
              <a
                href={instructor.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-blue-600 hover:underline"
              >
                GitHub Profile
              </a>
            )}
            {instructor.linkedin_url && (
              <a
                href={instructor.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-blue-600 hover:underline"
              >
                LinkedIn Profile
              </a>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
