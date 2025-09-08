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
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Checkbox } from './ui/checkbox'
import {
  BookOpen,
  Users,
  Calendar,
  Plus,
  TrendingUp,
  GraduationCap,
  MessageSquare,
  Send,
  Award,
  Search,
  Eye,
  Edit,
  MessageCircle
} from 'lucide-react'
import { apiService } from '@/lib/api'
import { toast } from 'sonner'


interface InstructorStats {
  total_courses: number
  total_students: number
  completed_courses: number
  courses: Course[]
}

interface Course {
  id: string
  title: string
  student_count: number
  level: string
  start_date: string
  end_date: string
}

interface Student {
  id: string
  full_name: string
  email: string
  phone?: string
  avatar?: string
  enrolled_courses: number
  avg_progress: number
  status: 'active' | 'inactive'
  date_joined: string
  enrollments: Enrollment[]
}

interface Enrollment {
  id: string
  course_title: string
  progress: number
  status: string
  enrolled_at: string
}

interface Message {
  id: string
  title: string
  message: string
  course_id: string
  course_title: string
  is_urgent: boolean
  created_at: string
  recipient_count?: number
}

interface Certificate {
  id: string
  student_name: string
  course_title: string
  issued_at: string
  certificate_text: string
}

interface InstructorDashboardProps {
  user: {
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
}

export function InstructorDashboard({ user }: InstructorDashboardProps) {
  const [stats, setStats] = useState<InstructorStats | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  // Modal states
  const [showPeriodModal, setShowPeriodModal] = useState(false)
  const [showMessageModal, setShowMessageModal] = useState(false)
  const [showCertificateModal, setShowCertificateModal] = useState(false)

  // Selected data
  const [selectedCourse, setSelectedCourse] = useState('')

  // Search and filter states
  const [studentSearch, setStudentSearch] = useState('')

  useEffect(() => {
    Promise.all([
      fetchDashboardData(),
      fetchStudents(),
      fetchMessages(),
      fetchCertificates()
    ])
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await apiService.get('/courses/instructor/dashboard/')
      if (response.error) throw new Error(response.error)
      setStats(response.data)
    } catch {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const fetchStudents = async () => {
    try {
      const response = await apiService.get('/instructor/students/')
      if (!response.error && response.data) {
        setStudents(response.data)
      }
    } catch {
      toast.error('Failed to load students')
    }
  }

  const fetchMessages = async () => {
    try {
      const response = await apiService.get('/instructor/messages/')
      if (!response.error && response.data) {
        setMessages(response.data)
      }
    } catch (error) {
      console.error('Failed to load messages:', error)
    }
  }

  const fetchCertificates = async () => {
    try {
      const response = await apiService.get('/certificates/')
      if (!response.error && response.data) {
        setCertificates(response.data)
      }
    } catch (error) {
      console.error('Failed to load certificates:', error)
    }
  }

  const handleCreatePeriod = async (periodData: {
    name: string
    start_time: string
    end_time: string
    days_of_week: string
    max_students: number
  }) => {
    try {
      const response = await apiService.post(`/courses/${selectedCourse}/periods/create/`, periodData)
      if (response.error) throw new Error(response.error)
      toast.success('Period created successfully')
      setShowPeriodModal(false)
      fetchDashboardData()
    } catch {
      toast.error('Failed to create period')
    }
  }

  const handleSendMessage = async (messageData: {
    title: string
    message: string
    is_urgent: boolean
  }) => {
    try {
      const response = await apiService.post('/instructor/messages/send/', {
        ...messageData,
        course_id: selectedCourse
      })
      if (response.error) throw new Error(response.error)
      toast.success('Message sent successfully')
      setShowMessageModal(false)
      fetchMessages()
    } catch {
      toast.error('Failed to send message')
    }
  }

  const handleAwardCertificate = async (certificateData: {
    enrollment_id: string
    certificate_text: string
  }) => {
    try {
      const response = await apiService.post(`/courses/enrollment/${certificateData.enrollment_id}/certificate/`, {
        certificate_text: certificateData.certificate_text
      })
      if (response.error) throw new Error(response.error)
      toast.success('Certificate awarded successfully')
      setShowCertificateModal(false)
      fetchCertificates()
    } catch {
      toast.error('Failed to award certificate')
    }
  }

  const filteredStudents = students.filter(student =>
    student.full_name.toLowerCase().includes(studentSearch.toLowerCase()) ||
    student.email.toLowerCase().includes(studentSearch.toLowerCase())
  )

  const filteredMessages = messages.filter(message =>
    message.title.toLowerCase().includes(messageSearch.toLowerCase()) ||
    message.course_title.toLowerCase().includes(messageSearch.toLowerCase())
  )

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  if (!stats) {
    return <div className="text-center p-8">Failed to load dashboard data</div>
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user.avatar} alt={user.full_name} />
            <AvatarFallback className="text-lg">
              {user.first_name?.[0]}{user.last_name?.[0]}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user.first_name}!</h1>
            <p className="text-muted-foreground">
              Manage your courses, track student progress, and communicate with your students.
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
                <p className="text-2xl font-bold">{stats.total_courses}</p>
                <p className="text-sm text-muted-foreground">Active Courses</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Users className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{stats.total_students}</p>
                <p className="text-sm text-muted-foreground">Total Students</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{stats.completed_courses}</p>
                <p className="text-sm text-muted-foreground">Completions</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-8 w-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold">
                  {stats.total_students > 0 ? Math.round((stats.completed_courses / stats.total_students) * 100) : 0}%
                </p>
                <p className="text-sm text-muted-foreground">Success Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="certificates">Certificates</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Course Management</h3>
            <div className="flex gap-2">
              <Dialog open={showPeriodModal} onOpenChange={setShowPeriodModal}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Period
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Period</DialogTitle>
                  </DialogHeader>
                  <PeriodCreateForm
                    courses={stats.courses}
                    onSubmit={handleCreatePeriod}
                    onCourseSelect={setSelectedCourse}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="grid gap-4">
            {stats.courses.map((course) => (
              <Card key={course.id}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg mb-2">{course.title}</h4>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>{course.student_count} students</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(course.start_date).toLocaleDateString()}</span>
                        </div>
                        <Badge variant="secondary">{course.level}</Badge>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm">
                        <Edit className="h-4 w-4 mr-1" />
                        Manage
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Student Management</h3>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  className="pl-8 w-64"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {filteredStudents.map((student) => (
              <Card key={student.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={student.avatar} alt={student.full_name} />
                        <AvatarFallback>
                          {student.full_name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-semibold">{student.full_name}</h4>
                        <p className="text-sm text-muted-foreground">{student.email}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span>{student.enrolled_courses} courses</span>
                          <span>•</span>
                          <span>{student.avg_progress}% avg progress</span>
                          <Badge
                            variant={student.status === 'active' ? 'default' : 'secondary'}
                            className="ml-2"
                          >
                            {student.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedStudent(student)
                          setShowStudentDetailModal(true)
                        }}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button variant="outline" size="sm">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        Message
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Messages Tab */}
        <TabsContent value="messages" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Messages & Announcements</h3>
            <div className="flex gap-2">
              <Dialog open={showMessageModal} onOpenChange={setShowMessageModal}>
                <DialogTrigger asChild>
                  <Button>
                    <MessageSquare className="h-4 w-4 mr-2" />
                    New Message
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Send Message</DialogTitle>
                  </DialogHeader>
                  <MessageForm onSubmit={handleSendMessage} />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="space-y-4">
            {filteredMessages.map((message) => (
              <Card key={message.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold mb-1">{message.title}</h4>
                      <p className="text-sm text-muted-foreground mb-2">{message.message}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Course: {message.course_title}</span>
                        <span>Sent: {new Date(message.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    {message.is_urgent && (
                      <Badge variant="destructive" className="text-xs">Urgent</Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Certificates Tab */}
        <TabsContent value="certificates" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Certificate Management</h3>
            <Dialog open={showCertificateModal} onOpenChange={setShowCertificateModal}>
              <DialogTrigger asChild>
                <Button>
                  <Award className="h-4 w-4 mr-2" />
                  Award Certificate
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Award Certificate</DialogTitle>
                </DialogHeader>
                <CertificateForm onSubmit={handleAwardCertificate} />
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {certificates.map((certificate) => (
              <Card key={certificate.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold mb-1">{certificate.course_title}</h4>
                      <p className="text-sm text-muted-foreground mb-2">
                        Awarded to: {certificate.student_name}
                      </p>
                      <p className="text-sm">{certificate.certificate_text}</p>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(certificate.issued_at).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Instructor Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium">Email Notifications</label>
                    <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                  </div>
                  <Checkbox />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium">Course Updates</label>
                    <p className="text-sm text-muted-foreground">Get notified about course changes</p>
                  </div>
                  <Checkbox />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Period Create Form Component
interface PeriodCreateFormProps {
  courses: Course[]
  onSubmit: (data: {
    name: string
    start_time: string
    end_time: string
    days_of_week: string
    max_students: number
  }) => void
  onCourseSelect: (courseId: string) => void
}

function PeriodCreateForm({ courses, onSubmit, onCourseSelect }: PeriodCreateFormProps) {
  const [formData, setFormData] = useState({
    course_id: '',
    name: '',
    start_time: '',
    end_time: '',
    days_of_week: '',
    max_students: 20
  })

  const handleSubmit = () => {
    if (formData.course_id && formData.name && formData.start_time && formData.end_time) {
      onCourseSelect(formData.course_id)
      onSubmit({
        name: formData.name,
        start_time: formData.start_time,
        end_time: formData.end_time,
        days_of_week: formData.days_of_week,
        max_students: formData.max_students
      })
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="course">Course</Label>
        <Select value={formData.course_id} onValueChange={(value) => setFormData({...formData, course_id: value})}>
          <SelectTrigger>
            <SelectValue placeholder="Select course..." />
          </SelectTrigger>
          <SelectContent>
            {courses.map((course) => (
              <SelectItem key={course.id} value={course.id}>
                {course.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="name">Period Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          placeholder="Morning Session"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="start_time">Start Time</Label>
          <Input
            id="start_time"
            type="time"
            value={formData.start_time}
            onChange={(e) => setFormData({...formData, start_time: e.target.value})}
          />
        </div>
        <div>
          <Label htmlFor="end_time">End Time</Label>
          <Input
            id="end_time"
            type="time"
            value={formData.end_time}
            onChange={(e) => setFormData({...formData, end_time: e.target.value})}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="days">Days of Week</Label>
        <Input
          id="days"
          value={formData.days_of_week}
          onChange={(e) => setFormData({...formData, days_of_week: e.target.value})}
          placeholder="Mon, Wed, Fri"
        />
      </div>

      <div>
        <Label htmlFor="max_students">Maximum Students</Label>
        <Input
          id="max_students"
          type="number"
          value={formData.max_students}
          onChange={(e) => setFormData({...formData, max_students: parseInt(e.target.value)})}
        />
      </div>

      <Button onClick={handleSubmit} className="w-full">
        Create Period
      </Button>
    </div>
  )
}

// Message Form Component
interface MessageFormProps {
  onSubmit: (data: {
    title: string
    message: string
    is_urgent: boolean
  }) => void
}

function MessageForm({ onSubmit }: MessageFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    is_urgent: false
  })

  const handleSubmit = () => {
    if (formData.title && formData.message) {
      onSubmit(formData)
      setFormData({ title: '', message: '', is_urgent: false })
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({...formData, title: e.target.value})}
          placeholder="Message title"
        />
      </div>

      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          value={formData.message}
          onChange={(e) => setFormData({...formData, message: e.target.value})}
          placeholder="Your message..."
          rows={4}
        />
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="urgent"
          checked={formData.is_urgent}
          onCheckedChange={(checked) => setFormData({...formData, is_urgent: !!checked})}
        />
        <Label htmlFor="urgent">Mark as urgent</Label>
      </div>

      <Button onClick={handleSubmit} className="w-full">
        <Send className="h-4 w-4 mr-2" />
        Send Message
      </Button>
    </div>
  )
}

// Certificate Form Component
interface CertificateFormProps {
  onSubmit: (data: {
    enrollment_id: string
    certificate_text: string
  }) => void
}

function CertificateForm({ onSubmit }: CertificateFormProps) {
  const [formData, setFormData] = useState({
    enrollment_id: '',
    certificate_text: ''
  })

  const handleSubmit = () => {
    if (formData.enrollment_id && formData.certificate_text) {
      onSubmit(formData)
      setFormData({ enrollment_id: '', certificate_text: '' })
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="enrollment">Student Enrollment</Label>
        <Input
          id="enrollment"
          value={formData.enrollment_id}
          onChange={(e) => setFormData({...formData, enrollment_id: e.target.value})}
          placeholder="Enrollment ID"
        />
      </div>

      <div>
        <Label htmlFor="certificate_text">Certificate Text</Label>
        <Textarea
          id="certificate_text"
          value={formData.certificate_text}
          onChange={(e) => setFormData({...formData, certificate_text: e.target.value})}
          placeholder="This certifies that..."
          rows={4}
        />
      </div>

      <Button onClick={handleSubmit} className="w-full">
        <Award className="h-4 w-4 mr-2" />
        Award Certificate
      </Button>
    </div>
  )
}
