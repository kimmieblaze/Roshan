import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Progress } from './ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Label } from './ui/label'
import Image from "next/image"
import {
  BookOpen,
  Clock,
  TrendingUp,
  Award,
  Play,
  CheckCircle,
  MessageSquare,
  Bell,
  Send,
  Download,
  Star,
  Target,
  AlertCircle
} from 'lucide-react'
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
    image_upload?: string
    price: number
    level: string
  }
  period: {
    id: number
    name: string
    start_time: string
    end_time: string
    days_of_week: string
    venue_name?: string
    venue_address?: string
  }
}

interface Message {
  id: string
  instructor_name: string
  course_title: string
  period_name?: string
  title: string
  message: string
  is_urgent: boolean
  created_at: string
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

interface DashboardProps {
  user: User
  onViewCourse: (courseId: string) => void
}

export function Dashboard({ user, onViewCourse }: DashboardProps) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [showMessageModal, setShowMessageModal] = useState(false)
  const [stats, setStats] = useState({
    totalCourses: 0,
    completedCourses: 0,
    inProgressCourses: 0,
    totalTimeSpent: 0,
    averageProgress: 0
  })

  useEffect(() => {
    Promise.all([
      fetchDashboardData(),
      fetchMessages(),
      fetchCertificates(),
      fetchAchievements()
    ])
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
      const totalProgress = enrollmentData.reduce((sum: number, e: Enrollment) => sum + e.progress, 0)
      const averageProgress = total > 0 ? Math.round(totalProgress / total) : 0

      setStats({
        totalCourses: total,
        completedCourses: completed,
        inProgressCourses: inProgress,
        totalTimeSpent: Math.floor(Math.random() * 100), // Placeholder - implement time tracking
        averageProgress
      })

    } catch (error) {
      toast.error('Failed to load dashboard data')
      console.error('Dashboard fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMessages = async () => {
    try {
      const response = await apiService.get('/student/messages/')
      if (!response.error && response.data) {
        setMessages(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error)
    }
  }

  const fetchCertificates = async () => {
    try {
      const response = await apiService.getMyCertificates()
      if (!response.error && response.data) {
        setCertificates(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch certificates:', error)
    }
  }

  const fetchAchievements = async () => {
    try {
      const response = await apiService.getMyAchievements()
      if (!response.error && response.data) {
        setAchievements(response.data)
      } else {
        // Mock achievements if none found
        setAchievements([
          {
            id: '1',
            title: 'First Enrollment',
            description: 'Successfully enrolled in your first course',
            earned_date: new Date().toISOString(),
            icon: 'BookOpen'
          },
          {
            id: '2',
            title: 'Active Learner',
            description: 'Attended 5 consecutive classes',
            earned_date: new Date().toISOString(),
            icon: 'TrendingUp'
          }
        ])
      }
    } catch (error) {
      console.error('Failed to fetch achievements:', error)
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

  const handleSendMessage = async (messageData: StudentMessageData) => {
  try {
    const response = await apiService.post('/messages/send/', messageData)
    if (response.error) throw new Error(response.error)
    toast.success('Message sent successfully!')
    setShowMessageModal(false)
    fetchMessages()
  } catch {
    toast.error('Failed to send message')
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
    } catch {
      toast.error('Failed to download certificate')
    }
  }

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
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user.avatar} alt={user.full_name} />
            <AvatarFallback className="text-lg">
              {user.first_name?.[0]}{user.last_name?.[0]}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold mb-2">
              Welcome back, {user.first_name}!
            </h1>
            <p className="text-muted-foreground">
              Ready to continue your learning journey? You have {stats.inProgressCourses} courses in progress.
            </p>
          </div>
        </div>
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
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{stats.averageProgress}%</p>
                <p className="text-sm text-muted-foreground">Avg Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">My Courses</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="certificates">Certificates</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        {/* Courses Tab */}
        <TabsContent value="overview" className="space-y-6">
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
                    <Image
                      src={enrollment.course.image_upload || enrollment.course.image}
                      alt={enrollment.course.title}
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
                    <div className="text-sm text-muted-foreground">
                      by {enrollment.course.instructor_name}
                    </div>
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
                        {enrollment.period.venue_name && (
                          <div className="text-sm text-muted-foreground">
                            <span className="font-medium">Venue:</span>{' '}
                            {enrollment.period.venue_name}
                          </div>
                        )}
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

        {/* Messages Tab */}
        <TabsContent value="messages" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Messages from Instructors</h3>
            <Dialog open={showMessageModal} onOpenChange={setShowMessageModal}>
              <DialogTrigger asChild>
                <Button>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Send Message to Instructor</DialogTitle>
                </DialogHeader>
                <StudentMessageForm
                  enrollments={enrollments}
                  onSubmit={handleSendMessage}
                />
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {messages.length > 0 ? (
              messages.slice(0, 10).map((message) => (
                <Card key={message.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>
                          {message.instructor_name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <p className="font-medium">{message.instructor_name}</p>
                          <Badge variant="secondary">Instructor</Badge>
                          {message.is_urgent && (
                            <Badge variant="destructive" className="flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              Urgent
                            </Badge>
                          )}
                        </div>
                        <h4 className="font-semibold mb-2">{message.title}</h4>
                        <p className="text-sm text-muted-foreground mb-2">{message.message}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>Course: {message.course_title}</span>
                          {message.period_name && <span>Period: {message.period_name}</span>}
                          <span>{new Date(message.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Messages</h3>
                  <p className="text-muted-foreground">Messages from your instructors will appear here</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Certificates Tab */}
        <TabsContent value="certificates" className="space-y-4">
          <div className="grid gap-4">
            {certificates.length > 0 ? (
              certificates.map((certificate) => (
                <Card key={certificate.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{certificate.course_title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Issued by {certificate.instructor_name} • {new Date(certificate.issued_date).toLocaleDateString()}
                        </p>
                        <p className="text-sm line-clamp-2">{certificate.certificate_text}</p>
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
              ))
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Certificates Yet</h3>
                  <p className="text-muted-foreground">Complete courses to earn certificates</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((achievement) => (
              <Card key={achievement.id}>
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    {achievement.icon === 'BookOpen' && <BookOpen className="h-6 w-6 text-primary" />}
                    {achievement.icon === 'TrendingUp' && <TrendingUp className="h-6 w-6 text-primary" />}
                    {achievement.icon === 'Award' && <Award className="h-6 w-6 text-primary" />}
                    {achievement.icon === 'Target' && <Target className="h-6 w-6 text-primary" />}
                    {!['BookOpen', 'TrendingUp', 'Award', 'Target'].includes(achievement.icon) &&
                     <Star className="h-6 w-6 text-primary" />}
                  </div>
                  <h4 className="font-medium mb-2">{achievement.title}</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    {achievement.description}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Earned {new Date(achievement.earned_date).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}

            {achievements.length === 0 && (
              <div className="col-span-full text-center py-8">
                <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold">No Achievements Yet</h3>
                <p className="text-muted-foreground">Complete courses to earn achievements</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

interface StudentMessageData {
  course_id: string
  title: string
  message: string
  is_urgent: boolean
}

// Student Message Form Component
interface StudentMessageFormProps {
  enrollments: Enrollment[]
  onSubmit: (data: StudentMessageData) => void
}


function StudentMessageForm({ enrollments, onSubmit }: StudentMessageFormProps) {
  useState<StudentMessageData>({
    course_id: '',
    title: '',
    message: '',
    is_urgent: false
  })

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      toast.error('Please fill in all required fields')
      return
    }

    onSubmit(formData)
    setFormData({ course_id: '', title: '', message: '', is_urgent: false })
  }

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="course">Course (Optional)</Label>
        <select
          id="course"
          value={formData.course_id}
          onChange={(e) => setFormData(prev => ({ ...prev, course_id: e.target.value }))}
          className="w-full mt-1 p-2 border rounded-md"
        >
          <option value="">General inquiry</option>
          {enrollments.map((enrollment) => (
            <option key={enrollment.id} value={enrollment.course.id}>
              {enrollment.course.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="title">Subject</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="Message subject"
          required
        />
      </div>

      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          value={formData.message}
          onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
          placeholder="Your message to the instructor..."
          rows={4}
          required
        />
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="urgent"
          checked={formData.is_urgent}
          onChange={(e) => setFormData(prev => ({ ...prev, is_urgent: e.target.checked }))}
        />
        <Label htmlFor="urgent" className="text-sm">Mark as urgent</Label>
      </div>

      <Button onClick={handleSubmit} className="w-full">
        <Send className="h-4 w-4 mr-2" />
        Send Message
      </Button>
    </div>
  )
}
