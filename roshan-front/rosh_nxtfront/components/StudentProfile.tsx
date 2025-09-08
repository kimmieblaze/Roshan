'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Progress } from './ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import {
  User,
  Mail,
  Phone,
  Calendar,
  BookOpen,
  Award,
  Clock,
  TrendingUp,
  Download,
  Edit,
  Settings,
  Github,
  Linkedin,
  MapPin,
  GraduationCap
} from 'lucide-react'
import { useAuth } from './providers/AuthProvider'
import { apiService } from '@/lib/api'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface Enrollment {
  id: number
  course: {
    id: string
    title: string
    instructor_name: string
    level: string
    image: string
    category_name: string
  }
  progress: number
  status: string
  enrolled_at: string
  period: {
    name: string
    start_time: string
    end_time: string
    days_of_week: string
  }
}

interface Certificate {
  id: string
  course_title: string
  instructor_name: string
  issued_date: string
  certificate_text: string
  is_verified: boolean
}

interface Achievement {
  id: string
  title: string
  description: string
  earned_date: string
  icon: string
}

export function StudentProfile() {
  const { user } = useAuth()
  const router = useRouter()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalCourses: 0,
    completedCourses: 0,
    totalHours: 0,
    averageProgress: 0
  })

  useEffect(() => {
    if (user) {
      Promise.all([
        fetchEnrollments(),
        fetchCertificates(),
        fetchAchievements()
      ])
    }
  }, [user])

  const fetchEnrollments = async () => {
    try {
      const response = await apiService.getMyEnrollments()
      if (response.error) throw new Error(response.error)

      const enrollmentData = response.data || []
      setEnrollments(enrollmentData)

      // Calculate stats
      const totalCourses = enrollmentData.length
      const completedCourses = enrollmentData.filter((e: Enrollment) => e.status === 'completed').length
      const totalProgress = enrollmentData.reduce((sum: number, e: Enrollment) => sum + e.progress, 0)
      const averageProgress = totalCourses > 0 ? Math.round(totalProgress / totalCourses) : 0

      setStats({
        totalCourses,
        completedCourses,
        totalHours: totalCourses * 40, // Estimated 40 hours per course
        averageProgress
      })
    } catch (error) {
      console.error('Failed to fetch enrollments:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCertificates = async () => {
    try {
      const response = await apiService.getMyCertificates()
      if (response.data) {
        setCertificates(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch certificates:', error)
    }
  }

  const fetchAchievements = async () => {
    try {
      const response = await apiService.getMyAchievements()
      if (response.data) {
        setAchievements(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch achievements:', error)
    }
  }

  const handleDownloadCertificate = async (certificateId: string) => {
    try {
      const response = await apiService.downloadMyCertificate(certificateId)
      if (response.error) throw new Error(response.error)

      // Create download link
      const url = window.URL.createObjectURL(response.data as Blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `certificate-${certificateId}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast.success('Certificate downloaded successfully')
    } catch (error) {
      toast.error('Failed to download certificate')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'enrolled':
        return 'bg-blue-100 text-blue-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatTime = (time: string) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return <div>Please log in to view your profile</div>
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user.avatar} alt={user.full_name} />
              <AvatarFallback className="text-2xl">
                {user.first_name?.[0]}{user.last_name?.[0]}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-bold mb-2">{user.full_name}</h1>
              <p className="text-muted-foreground mb-4">{user.bio || 'Passionate learner exploring new technologies'}</p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-1">
                  <Mail className="h-4 w-4" />
                  <span>{user.email}</span>
                </div>
                {user.phone && (
                  <div className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    <span>{user.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>Joined {new Date(user.date_joined).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Social Links */}
              <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                {user.github_url && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={user.github_url} target="_blank" rel="noopener noreferrer">
                      <Github className="h-4 w-4 mr-2" />
                      GitHub
                    </a>
                  </Button>
                )}
                {user.linkedin_url && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={user.linkedin_url} target="_blank" rel="noopener noreferrer">
                      <Linkedin className="h-4 w-4 mr-2" />
                      LinkedIn
                    </a>
                  </Button>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Button onClick={() => router.push('/settings')}>
                <Settings className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6 text-center">
            <BookOpen className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold">{stats.totalCourses}</div>
            <div className="text-sm text-muted-foreground">Courses Enrolled</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <GraduationCap className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold">{stats.completedCourses}</div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <Clock className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold">{stats.totalHours}h</div>
            <div className="text-sm text-muted-foreground">Learning Hours</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <TrendingUp className="h-8 w-8 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold">{stats.averageProgress}%</div>
            <div className="text-sm text-muted-foreground">Avg Progress</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="courses" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="courses">My Courses</TabsTrigger>
          <TabsTrigger value="certificates">Certificates</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="courses" className="space-y-4">
          <div className="grid gap-4">
            {enrollments.map((enrollment) => (
              <Card key={enrollment.id} className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                      {enrollment.course.title.charAt(0)}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-lg">{enrollment.course.title}</h3>
                          <p className="text-sm text-muted-foreground">by {enrollment.course.instructor_name}</p>
                        </div>
                        <Badge className={getStatusColor(enrollment.status)}>
                          {enrollment.status.charAt(0).toUpperCase() + enrollment.status.slice(1)}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-4 mb-3">
                        <Badge variant="outline">{enrollment.course.level}</Badge>
                        <Badge variant="secondary">{enrollment.course.category_name}</Badge>
                        <span className="text-sm text-muted-foreground">
                          Enrolled {new Date(enrollment.enrolled_at).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between text-sm">
                          <span>Progress</span>
                          <span>{enrollment.progress}%</span>
                        </div>
                        <Progress value={enrollment.progress} className="h-2" />
                      </div>

                      {enrollment.period && (
                        <div className="text-sm text-muted-foreground mb-4">
                          <strong>Schedule:</strong> {enrollment.period.name} • {' '}
                          {formatTime(enrollment.period.start_time)} - {formatTime(enrollment.period.end_time)} • {' '}
                          {enrollment.period.days_of_week}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => router.push(`/courses/${enrollment.course.id}`)}
                        >
                          View Course
                        </Button>
                        {enrollment.status === 'enrolled' && (
                          <Button variant="outline" size="sm">
                            Continue Learning
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {enrollments.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Courses Yet</h3>
                <p className="text-muted-foreground mb-4">Start your learning journey today</p>
                <Button onClick={() => router.push('/courses')}>
                  Browse Courses
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="certificates">
          <div className="grid gap-4">
            {certificates.map((certificate) => (
              <Card key={certificate.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{certificate.course_title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        Issued by {certificate.instructor_name} • {new Date(certificate.issued_date).toLocaleDateString()}
                      </p>
                      <p className="text-sm">{certificate.certificate_text}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {certificate.is_verified && (
                        <Badge className="bg-green-100 text-green-800">Verified</Badge>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadCertificate(certificate.id)}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {certificates.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Certificates Yet</h3>
                <p className="text-muted-foreground">Complete courses to earn certificates</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="achievements">
          <div className="grid gap-4 md:grid-cols-2">
            {achievements.map((achievement) => (
              <Card key={achievement.id}>
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Award className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{achievement.title}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>
                  <p className="text-xs text-muted-foreground">
                    Earned {new Date(achievement.earned_date).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {achievements.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Achievements Yet</h3>
                <p className="text-muted-foreground">Keep learning to unlock achievements</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
