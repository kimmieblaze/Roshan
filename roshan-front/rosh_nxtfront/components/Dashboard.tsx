import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Progress } from './ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { BookOpen, Clock, Calendar, TrendingUp, Award, Users, Play, CheckCircle } from 'lucide-react'
import { ImageWithFallback } from './figma/ImageWithFallback'
import { apiService } from '@/lib/api'
import { toast } from 'sonner'

interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  full_name: string
  avatar?: string
  bio?: string
  is_instructor: boolean
}

interface Enrollment {
  id: number
  status: string
  enrolled_at: string
  progress: number
  course: {
    id: string
    title: string
    description: string
    instructor_name: string
    duration: string
    image: string
    price: number
    level: string
  }
  period: {
    id: number
    name: string
    start_time: string
    end_time: string
    days_of_week: string
  }
}

interface DashboardProps {
  user: User
  onViewCourse: (courseId: string) => void
}

export function Dashboard({ user, onViewCourse }: DashboardProps) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalCourses: 0,
    completedCourses: 0,
    inProgressCourses: 0,
    totalTimeSpent: 0
  })

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const response = await apiService.getMyEnrollments()

      if (response.error) {
        throw new Error(response.error)
      }

      const enrollmentData = response.data || []
      setEnrollments(enrollmentData)

      // Calculate stats
      const total = enrollmentData.length
      const completed = enrollmentData.filter((e: Enrollment) => e.status === 'completed').length
      const inProgress = enrollmentData.filter((e: Enrollment) => e.status === 'enrolled').length

      setStats({
        totalCourses: total,
        completedCourses: completed,
        inProgressCourses: inProgress,
        totalTimeSpent: Math.floor(Math.random() * 100) // Placeholder - implement time tracking
      })

    } catch (error) {
      toast.error('Failed to load dashboard data')
      console.error('Dashboard fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (time: string) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  const formatDaysOfWeek = (days: string) => {
    const dayMap: { [key: string]: string } = {
      'Mon': 'Monday',
      'Tue': 'Tuesday',
      'Wed': 'Wednesday',
      'Thu': 'Thursday',
      'Fri': 'Friday',
      'Sat': 'Saturday',
      'Sun': 'Sunday'
    }

    return days.split(',').map(day => dayMap[day.trim()] || day.trim()).join(', ')
  }

  const getNextClass = (enrollment: Enrollment) => {
    const days = enrollment.period.days_of_week.split(',').map(d => d.trim())
    const today = new Date()
    const dayMap: { [key: string]: number } = {
      'Sun': 0, 'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6
    }

    // Find next occurrence
    for (let i = 0; i < 7; i++) {
      const nextDate = new Date(today)
      nextDate.setDate(today.getDate() + i)
      const dayName = Object.keys(dayMap).find(key => dayMap[key] === nextDate.getDay())

      if (dayName && days.includes(dayName)) {
        return nextDate.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        }) + ` at ${formatTime(enrollment.period.start_time)}`
      }
    }
    return 'No upcoming classes'
  }

  const mockAchievements = [
    {
      id: '1',
      title: 'First Enrollment',
      description: 'Successfully enrolled in your first course',
      icon: BookOpen,
      earnedDate: new Date().toISOString()
    },
    {
      id: '2',
      title: 'Active Learner',
      description: 'Attended 5 consecutive classes',
      icon: TrendingUp,
      earnedDate: new Date().toISOString()
    }
  ]

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-100 rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user.first_name}! 👋
        </h1>
        <p className="text-muted-foreground">
          Ready to continue your learning journey? You have {stats.inProgressCourses} courses in progress.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{stats.totalCourses}</p>
                <p className="text-sm text-muted-foreground">Total Courses</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{stats.completedCourses}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Clock className="h-8 w-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold">{stats.totalTimeSpent}h</p>
                <p className="text-sm text-muted-foreground">Time Spent</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Award className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{mockAchievements.length}</p>
                <p className="text-sm text-muted-foreground">Achievements</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="courses" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="courses">My Courses</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="courses" className="space-y-6">
          {enrollments.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Courses Yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Start your learning journey by enrolling in a course
                </p>
                <Button onClick={() => onViewCourse('browse')}>
                  Browse Courses
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {enrollments.map(enrollment => (
                <Card key={enrollment.id} className="overflow-hidden">
                  <div className="aspect-video relative">
                    <ImageWithFallback
                      src={enrollment.course.image_upload}
                      alt={enrollment.course.title}
                      width={400}
                      height={250}
                      className="w-full h-full object-cover"
                    />
                    <Badge
                      className="absolute top-2 right-2"
                      variant={enrollment.status === 'completed' ? 'default' : 'secondary'}
                    >
                      {enrollment.status === 'completed' ? 'Completed' :
                       enrollment.status === 'enrolled' ? 'In Progress' :
                       enrollment.status.charAt(0).toUpperCase() + enrollment.status.slice(1)}
                    </Badge>
                  </div>

                  <CardHeader className="pb-4">
                    <CardTitle className="line-clamp-1">{enrollment.course.title}</CardTitle>
                    <CardDescription>by {enrollment.course.instructor_name}</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{enrollment.progress}%</span>
                      </div>
                      <Progress value={enrollment.progress} className="w-full" />
                    </div>

                    {enrollment.status === 'enrolled' && (
                      <div className="space-y-2">
                        <div className="text-sm">
                          <span className="font-medium">Schedule:</span> {enrollment.period.name}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <span className="font-medium">Time:</span>{' '}
                          {formatTime(enrollment.period.start_time)} - {formatTime(enrollment.period.end_time)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <span className="font-medium">Days:</span>{' '}
                          {formatDaysOfWeek(enrollment.period.days_of_week)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <span className="font-medium">Next Class:</span>{' '}
                          {getNextClass(enrollment)}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        onClick={() => onViewCourse(enrollment.course.id)}
                      >
                        <Play className="h-4 w-4 mr-2" />
                        {enrollment.status === 'completed' ? 'Review' : 'Continue'}
                      </Button>
                      {enrollment.status === 'completed' && (
                        <Button variant="outline">
                          <Award className="h-4 w-4 mr-2" />
                          Certificate
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Your Achievements</CardTitle>
              <CardDescription>
                Celebrate your learning milestones
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mockAchievements.map(achievement => {
                  const IconComponent = achievement.icon
                  return (
                    <Card key={achievement.id}>
                      <CardContent className="p-6 text-center">
                        <div className="w-12 h-12 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                          <IconComponent className="h-6 w-6 text-primary" />
                        </div>
                        <h4 className="font-medium mb-2">{achievement.title}</h4>
                        <p className="text-sm text-muted-foreground mb-2">
                          {achievement.description}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Earned {new Date(achievement.earnedDate).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  )
                })}

                {mockAchievements.length === 0 && (
                  <div className="col-span-full text-center py-8">
                    <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold">No Achievements Yet</h3>
                    <p className="text-muted-foreground">Complete courses to earn achievements</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
