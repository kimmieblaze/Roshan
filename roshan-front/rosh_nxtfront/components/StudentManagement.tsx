import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Progress } from './ui/progress'
import {
  Search,
  Filter,
  Download,
  Mail,
  MessageSquare,
  Calendar,
  BookOpen,
  Award,
  Users,
  TrendingUp,
  MoreHorizontal,
  Eye,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  GraduationCap,
  Phone,
  MapPin,
  User,
  Edit,
  Trash2
} from 'lucide-react'
import { apiService } from '@/lib/api'
import { toast } from 'sonner'
import { useAuth } from './providers/AuthProvider'

interface Student {
  id: string
  full_name: string
  email: string
  phone?: string
  avatar?: string
  bio?: string
  date_joined: string
  enrolled_courses: number
  completed_courses: number
  avg_progress: number
  status: 'active' | 'inactive' | 'suspended'
  last_login?: string
  total_spent: number
  enrollments: Enrollment[]
}

interface Enrollment {
  id: string
  course_title: string
  course_id: string
  enrolled_at: string
  status: 'enrolled' | 'completed' | 'cancelled'
  progress: number
  period_name?: string
  start_time?: string
  end_time?: string
  days_of_week?: string
}

interface StudentStats {
  total_students: number
  active_students: number
  completed_courses: number
  avg_completion_rate: number
  total_revenue: number
  new_enrollments_this_month: number
}

export function StudentManagement() {
  const { user } = useAuth()
  const [students, setStudents] = useState<Student[]>([])
  const [stats, setStats] = useState<StudentStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [courseFilter, setCourseFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [showMessageModal, setShowMessageModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [courses, setCourses] = useState([])

  useEffect(() => {
    Promise.all([
      fetchStudents(),
      fetchStats(),
      fetchCourses()
    ])
  }, [])

  const fetchStudents = async () => {
    try {
      setLoading(true)
      const response = await apiService.get('/instructor/students/')
      if (!response.error) {
        setStudents(response.data || [])
      }
    } catch (error) {
      console.error('Failed to fetch students:', error)
      toast.error('Failed to load students')
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await apiService.get('/instructor/student-stats/')
      if (!response.error) {
        setStats(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  const fetchCourses = async () => {
    try {
      const response = await apiService.get('/courses/instructor/dashboard/')
      if (!response.error && response.data?.courses) {
        setCourses(response.data.courses)
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    }
  }

  const handleSendMessage = async (messageData: any) => {
    try {
      const response = await apiService.post('/instructor/send-student-message/', {
        student_id: selectedStudent?.id,
        ...messageData
      })
      if (response.error) throw new Error(response.error)

      toast.success('Message sent successfully!')
      setShowMessageModal(false)
    } catch (error) {
      toast.error('Failed to send message')
    }
  }

  const handleStatusChange = async (studentId: string, newStatus: string) => {
    try {
      const response = await apiService.put(`/instructor/students/${studentId}/status/`, {
        status: newStatus
      })
      if (response.error) throw new Error(response.error)

      setStudents(prev => prev.map(student =>
        student.id === studentId ? { ...student, status: newStatus as any } : student
      ))
      toast.success('Student status updated')
    } catch (error) {
      toast.error('Failed to update student status')
    }
  }

  const exportStudentData = async () => {
    try {
      const response = await apiService.get('/instructor/export-students/')
      if (response.error) throw new Error(response.error)

      // Create and download CSV
      const blob = new Blob([response.data], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `students-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast.success('Student data exported successfully')
    } catch (error) {
      toast.error('Failed to export student data')
    }
  }

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || student.status === statusFilter
    const matchesCourse = courseFilter === 'all' ||
      student.enrollments.some(e => e.course_id === courseFilter)

    return matchesSearch && matchesStatus && matchesCourse
  }).sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.full_name.localeCompare(b.full_name)
      case 'progress':
        return b.avg_progress - a.avg_progress
      case 'enrollments':
        return b.enrolled_courses - a.enrolled_courses
      case 'joined':
        return new Date(b.date_joined).getTime() - new Date(a.date_joined).getTime()
      default:
        return 0
    }
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'inactive':
        return 'bg-gray-100 text-gray-800'
      case 'suspended':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Student Management</h2>
          <p className="text-muted-foreground">
            Manage and monitor your students' progress
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportStudentData}>
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Users className="h-6 w-6 text-blue-600" />
                <div>
                  <div className="text-2xl font-bold">{stats.total_students}</div>
                  <div className="text-sm text-muted-foreground">Total Students</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-6 w-6 text-green-600" />
                <div>
                  <div className="text-2xl font-bold">{stats.active_students}</div>
                  <div className="text-sm text-muted-foreground">Active Students</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-6 w-6 text-purple-600" />
                <div>
                  <div className="text-2xl font-bold">{Math.round(stats.avg_completion_rate)}%</div>
                  <div className="text-sm text-muted-foreground">Completion Rate</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Award className="h-6 w-6 text-orange-600" />
                <div>
                  <div className="text-2xl font-bold">{formatCurrency(stats.total_revenue)}</div>
                  <div className="text-sm text-muted-foreground">Total Revenue</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>

            <Select value={courseFilter} onValueChange={setCourseFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Course" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                {courses.map((course: any) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="progress">Progress</SelectItem>
                <SelectItem value="enrollments">Enrollments</SelectItem>
                <SelectItem value="joined">Date Joined</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      <Card>
        <CardHeader>
          <CardTitle>Students ({filteredStudents.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredStudents.length > 0 ? (
            <div className="space-y-4">
              {filteredStudents.map((student) => (
                <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="flex items-center gap-4 flex-1">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={student.avatar} alt={student.full_name} />
                      <AvatarFallback>
                        {student.full_name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold truncate">{student.full_name}</h4>
                        <Badge className={getStatusColor(student.status)}>
                          {student.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{student.email}</p>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{student.enrolled_courses} courses</span>
                        <span>•</span>
                        <span>{student.avg_progress}% avg progress</span>
                        <span>•</span>
                        <span>Joined {new Date(student.date_joined).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="hidden sm:block text-right">
                      <div className="text-sm font-medium mb-1">Progress</div>
                      <div className="w-24">
                        <Progress value={student.avg_progress} className="h-2" />
                        <div className="text-xs text-muted-foreground mt-1">
                          {student.avg_progress}%
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedStudent(student)
                        setShowDetailsModal(true)
                      }}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedStudent(student)
                        setShowMessageModal(true)
                      }}
                    >
                      <MessageSquare className="h-4 w-4 mr-1" />
                      Message
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Students Found</h3>
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== 'all' || courseFilter !== 'all'
                  ? 'Try adjusting your search criteria'
                  : 'Students will appear here once they enroll in your courses'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Student Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Student Details</DialogTitle>
          </DialogHeader>

          {selectedStudent && (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="enrollments">Enrollments</TabsTrigger>
                <TabsTrigger value="progress">Progress</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <div className="flex items-start gap-6">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={selectedStudent.avatar} alt={selectedStudent.full_name} />
                    <AvatarFallback className="text-lg">
                      {selectedStudent.full_name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-semibold">{selectedStudent.full_name}</h3>
                      <Badge className={getStatusColor(selectedStudent.status)}>
                        {selectedStudent.status}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground mb-4">{selectedStudent.bio}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{selectedStudent.email}</span>
                      </div>
                      {selectedStudent.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{selectedStudent.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">Joined {new Date(selectedStudent.date_joined).toLocaleDateString()}</span>
                      </div>
                      {selectedStudent.last_login && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Last seen {new Date(selectedStudent.last_login).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <BookOpen className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold">{selectedStudent.enrolled_courses}</div>
                      <div className="text-sm text-muted-foreground">Enrolled Courses</div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4 text-center">
                      <GraduationCap className="h-6 w-6 text-green-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold">{selectedStudent.completed_courses}</div>
                      <div className="text-sm text-muted-foreground">Completed</div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4 text-center">
                      <TrendingUp className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold">{selectedStudent.avg_progress}%</div>
                      <div className="text-sm text-muted-foreground">Avg Progress</div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="enrollments" className="space-y-4">
                {selectedStudent.enrollments.map((enrollment) => (
                  <Card key={enrollment.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold">{enrollment.course_title}</h4>
                          <p className="text-sm text-muted-foreground">
                            Enrolled {new Date(enrollment.enrolled_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge className={getStatusColor(enrollment.status)}>
                          {enrollment.status}
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{enrollment.progress}%</span>
                        </div>
                        <Progress value={enrollment.progress} className="h-2" />
                      </div>

                      {enrollment.period_name && (
                        <div className="mt-3 text-sm text-muted-foreground">
                          <span className="font-medium">Schedule:</span> {enrollment.period_name}
                          {enrollment.start_time && enrollment.end_time && (
                            <span> • {enrollment.start_time} - {enrollment.end_time}</span>
                          )}
                          {enrollment.days_of_week && (
                            <span> • {enrollment.days_of_week}</span>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="progress" className="space-y-4">
                <div className="space-y-4">
                  <h4 className="font-semibold">Course Progress Overview</h4>
                  {selectedStudent.enrollments.map((enrollment) => (
                    <div key={enrollment.id} className="flex items-center gap-4 p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">{enrollment.course_title}</div>
                        <div className="text-sm text-muted-foreground">
                          {enrollment.status === 'completed' ? 'Completed' : `${enrollment.progress}% complete`}
                        </div>
                      </div>
                      <div className="w-32">
                        <Progress value={enrollment.progress} className="h-2" />
                      </div>
                      <div className="text-sm font-medium">
                        {enrollment.progress}%
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Message Modal */}
      <Dialog open={showMessageModal} onOpenChange={setShowMessageModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Message to {selectedStudent?.full_name}</DialogTitle>
          </DialogHeader>
          <MessageForm onSubmit={handleSendMessage} />
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Message Form Component
interface MessageFormProps {
  onSubmit: (data: any) => void
}

function MessageForm({ onSubmit }: MessageFormProps) {
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    priority: 'normal'
  })

  const handleSubmit = () => {
    if (formData.subject && formData.message) {
      onSubmit(formData)
      setFormData({ subject: '', message: '', priority: 'normal' })
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium">Subject</label>
        <Input
          value={formData.subject}
          onChange={(e) => setFormData({...formData, subject: e.target.value})}
          placeholder="Message subject"
        />
      </div>

      <div>
        <label className="text-sm font-medium">Priority</label>
        <Select value={formData.priority} onValueChange={(value) => setFormData({...formData, priority: value})}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="normal">Normal</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="urgent">Urgent</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-sm font-medium">Message</label>
        <Textarea
          value={formData.message}
          onChange={(e) => setFormData({...formData, message: e.target.value})}
          placeholder="Your message..."
          rows={4}
        />
      </div>

      <Button onClick={handleSubmit} className="w-full">
        <Send className="h-4 w-4 mr-2" />
        Send Message
      </Button>
    </div>
  )
}
