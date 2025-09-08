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
import { StudentManagement } from "./StudentManagement"
import { Checkbox } from './ui/checkbox'
import {
  BookOpen,
  Users,
  Award,
  Calendar,
  Plus,
  Clock,
  CheckCircle,
  TrendingUp,
  GraduationCap,
  MessageSquare,
  MapPin,
  Send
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

interface InstructorDashboardProps {
  user: any
}

export function InstructorDashboard({ user }: InstructorDashboardProps) {
  const [stats, setStats] = useState<InstructorStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [showPeriodModal, setShowPeriodModal] = useState(false)
  const [showMessageModal, setShowMessageModal] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<string>('')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await apiService.get('/courses/instructor/dashboard/')
      if (response.error) throw new Error(response.error)
      setStats(response.data)
    } catch (error) {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePeriod = async (periodData: any) => {
    try {
      const response = await apiService.post(`/courses/${selectedCourse}/periods/create/`, periodData)
      if (response.error) throw new Error(response.error)
      toast.success('Period created successfully')
      setShowPeriodModal(false)
      fetchDashboardData()
    } catch (error) {
      toast.error('Failed to create period')
    }
  }

  const handleSendMessage = async (messageData: any) => {
    try {
      const response = await apiService.post('/courses/instructor/messages/send/', {
        ...messageData,
        course_id: selectedCourse
      })
      if (response.error) throw new Error(response.error)
      toast.success('Message sent successfully')
      setShowMessageModal(false)
    } catch (error) {
      toast.error('Failed to send message')
    }
  }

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
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user.first_name}! 👨‍🏫
        </h1>
        <p className="text-muted-foreground">
          Manage your courses, track student progress, and communicate with your students.
        </p>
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
      <Tabs defaultValue="courses" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="courses">My Courses</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
        </TabsList>

        <TabsContent value="courses" className="space-y-4">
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

              <Dialog open={showMessageModal} onOpenChange={setShowMessageModal}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Send Message
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Send Message to Students</DialogTitle>
                  </DialogHeader>
                  <MessageForm
                    courses={stats.courses}
                    onSubmit={handleSendMessage}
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
                        View Students
                      </Button>
                      <Button size="sm">
                        Manage
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="students">
          <Card>
            <CardContent className="p-6">
                 <StudentManagement />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="messages">
          <Card>
            <CardContent className="p-6">
              <p className="text-muted-foreground text-center py-8">
                Message history and management coming soon...
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Enhanced Period Create Form
interface PeriodCreateFormProps {
  courses: Course[]
  onSubmit: (data: any) => void
  onCourseSelect: (courseId: string) => void
}

function PeriodCreateForm({ courses, onSubmit, onCourseSelect }: PeriodCreateFormProps) {
  const [formData, setFormData] = useState({
    course_id: '',
    name: '',
    start_time: '',
    end_time: '',
    days_of_week: [] as string[],
    max_students: 30,
    venue_name: '',
    venue_address: '',
    venue_coordinates: ''
  })

  const weekDays = [
    { value: 'Mon', label: 'Monday' },
    { value: 'Tue', label: 'Tuesday' },
    { value: 'Wed', label: 'Wednesday' },
    { value: 'Thu', label: 'Thursday' },
    { value: 'Fri', label: 'Friday' },
    { value: 'Sat', label: 'Saturday' },
    { value: 'Sun', label: 'Sunday' }
  ]

  const handleDayChange = (day: string, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        days_of_week: [...prev.days_of_week, day]
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        days_of_week: prev.days_of_week.filter(d => d !== day)
      }))
    }
  }

  const handleSubmit = () => {
    onCourseSelect(formData.course_id)
    onSubmit({
      ...formData,
      days_of_week: formData.days_of_week.join(',')
    })
  }

  return (
    <div className="space-y-4 max-h-96 overflow-y-auto">
      <div>
        <Label htmlFor="course">Course</Label>
        <Select onValueChange={(value) => setFormData({...formData, course_id: value})}>
          <SelectTrigger>
            <SelectValue placeholder="Select course" />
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
          placeholder="e.g., Morning Session, Evening Batch"
          required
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
            required
          />
        </div>
        <div>
          <Label htmlFor="end_time">End Time</Label>
          <Input
            id="end_time"
            type="time"
            value={formData.end_time}
            onChange={(e) => setFormData({...formData, end_time: e.target.value})}
            required
          />
        </div>
      </div>

      <div>
        <Label>Days of Week</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {weekDays.map((day) => (
            <div key={day.value} className="flex items-center space-x-2">
              <Checkbox
                id={day.value}
                checked={formData.days_of_week.includes(day.value)}
                onCheckedChange={(checked) => handleDayChange(day.value, checked as boolean)}
              />
              <Label htmlFor={day.value} className="text-sm">{day.label}</Label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor="max_students">Max Students</Label>
        <Input
          id="max_students"
          type="number"
          value={formData.max_students}
          onChange={(e) => setFormData({...formData, max_students: Number(e.target.value)})}
          min="1"
          max="100"
        />
      </div>

      <div>
        <Label htmlFor="venue_name">Venue Name</Label>
        <Input
          id="venue_name"
          value={formData.venue_name}
          onChange={(e) => setFormData({...formData, venue_name: e.target.value})}
          placeholder="e.g., Main Campus, Lab A"
        />
      </div>

      <div>
        <Label htmlFor="venue_address">Venue Address</Label>
        <Textarea
          id="venue_address"
          value={formData.venue_address}
          onChange={(e) => setFormData({...formData, venue_address: e.target.value})}
          placeholder="Full address of the venue"
        />
      </div>

      <div>
        <Label htmlFor="venue_coordinates">Coordinates (Optional)</Label>
        <Input
          id="venue_coordinates"
          value={formData.venue_coordinates}
          onChange={(e) => setFormData({...formData, venue_coordinates: e.target.value})}
          placeholder="latitude,longitude (e.g., -1.2864,36.7821)"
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
  courses: Course[]
  onSubmit: (data: any) => void
  onCourseSelect: (courseId: string) => void
}

function MessageForm({ courses, onSubmit, onCourseSelect }: MessageFormProps) {
  const [formData, setFormData] = useState({
    course_id: '',
    title: '',
    message: '',
    is_urgent: false
  })

  const handleSubmit = () => {
    onCourseSelect(formData.course_id)
    onSubmit(formData)
  }

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="message_course">Course</Label>
        <Select onValueChange={(value) => setFormData({...formData, course_id: value})}>
          <SelectTrigger>
            <SelectValue placeholder="Select course" />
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
        <Label htmlFor="message_title">Subject</Label>
        <Input
          id="message_title"
          value={formData.title}
          onChange={(e) => setFormData({...formData, title: e.target.value})}
          placeholder="Message subject"
          required
        />
      </div>

      <div>
        <Label htmlFor="message_content">Message</Label>
        <Textarea
          id="message_content"
          value={formData.message}
          onChange={(e) => setFormData({...formData, message: e.target.value})}
          placeholder="Your message to students..."
          rows={4}
          required
        />
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="is_urgent"
          checked={formData.is_urgent}
          onCheckedChange={(checked) => setFormData({...formData, is_urgent: checked as boolean})}
        />
        <Label htmlFor="is_urgent">Mark as urgent</Label>
      </div>

      <Button onClick={handleSubmit} className="w-full">
        <Send className="h-4 w-4 mr-2" />
        Send Message
      </Button>
    </div>
  )
}
