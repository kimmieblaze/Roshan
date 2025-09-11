'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Mail, Phone, Calendar, Edit, Settings, Send, Award, ArrowRight, GraduationCap, Briefcase } from 'lucide-react'
import { apiService } from '@/lib/api'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { useAuth } from './providers/AuthProvider'


interface Course {
  id: string
  title: string
  description: string
  price: number
  start_date: string
  end_date: string
  students: number
  periods: Period[]
}

interface Period {
  id: string;
  name: string;
  start_time: string;
  end_time: string;
  days_of_week: string;
  venue_name?: string;
  venue_address?: string;
  venue_coordinates?: string;
}

// Define the type for the data passed to the onSubmit function
interface MessageFormData {
  subject: string;
  message: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
}

// Message Form Component
interface MessageFormProps {
  courses: Course[]
  onSubmit: (data: MessageFormData) => void // Fixed the 'any' type
}

function MessageForm({ onSubmit }: MessageFormProps) {
  const [formData, setFormData] = useState<MessageFormData>({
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
        <Input value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})} placeholder="Message subject" />
      </div>
      <div>
        <label className="text-sm font-medium">Priority</label>
        <Select value={formData.priority} onValueChange={(value) => setFormData({...formData, priority: value as 'low' | 'normal' | 'high' | 'urgent'})}>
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
        <Textarea value={formData.message} onChange={(e) => setFormData({...formData, message: e.target.value})} placeholder="Your message..." rows={4} />
      </div>
      <Button onClick={handleSubmit} className="w-full">
        <Send className="h-4 w-4 mr-2" /> Send Message
      </Button>
    </div>
  )
}

// Certificate Form Component
interface CertificateFormProps {
  onSubmit: (data: { enrollment_id: string; certificate_text: string }) => void;
}

function CertificateForm({ onSubmit }: CertificateFormProps) {
  const [formData, setFormData] = useState({ enrollment_id: '', certificate_text: '' })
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
        <Award className="h-4 w-4 mr-2" /> Award Certificate
      </Button>
    </div>
  )
}

interface Instructor {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  date_joined: string;
  years_experience: number;
  specialties: string[];
  total_courses: number;
  total_students: number;
}


export function InstructorProfile() {
  const { user } = useAuth()
  const router = useRouter()
  const [instructor, setInstructor] = useState<Instructor | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchInstructorProfile = useCallback(async () => {
    try {
      if (!user) {
        setLoading(false)
        return
      }
      const response = await apiService.getInstructorProfile()
      if (response.error) {
        throw new Error(response.error)
      }
      setInstructor(response.data)
    } catch (error) {
      toast.error('Failed to load instructor profile')
      console.error('Failed to fetch instructor profile:', error)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchInstructorProfile()
  }, [fetchInstructorProfile]) // Added `fetchInstructorProfile` to the dependency array

  const handleMessageSubmit = async (data: MessageFormData) => {
    try {
      const response = await apiService.post('messages/', data);
      if (response.error) {
        throw new Error(response.error);
      }
      toast.success('Message sent successfully!');
    } catch {
      toast.error('Failed to send message.');
    }
  };

  const handleCertificateAward = async (data: { enrollment_id: string; certificate_text: string }) => {
    try {
      const response = await apiService.post(`enrollments/${data.enrollment_id}/award_certificate/`, { certificate_text: data.certificate_text });
      if (response.error) {
        throw new Error(response.error);
      }
      toast.success('Certificate awarded successfully!');
    } catch {
      toast.error('Failed to award certificate.');
    }

  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Loading profile...</span>
      </div>
    )
  }

  if (!instructor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-500 mb-2">Profile not found</h2>
          <p className="text-muted-foreground mb-4">Could not load instructor profile.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile Card */}
          <Card className="md:col-span-1 h-fit">
            <CardContent className="p-6 text-center space-y-4">
              <Avatar className="w-24 h-24 mx-auto">
                <AvatarImage src={instructor.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${instructor.email}`} />
                <AvatarFallback>{instructor.full_name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <h3 className="text-xl font-bold">{instructor.full_name}</h3>
                <p className="text-sm text-muted-foreground">
                  <Badge variant="secondary" className="mr-1">Instructor</Badge>
                  {instructor.specialties?.length ? instructor.specialties.join(' • ') : 'No specialties'}
                </p>
                <p className="text-sm text-muted-foreground">{instructor.bio}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-left">
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <span>{instructor.email}</span>
                </div>
                {instructor.phone && (
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span>{instructor.phone}</span>
                  </div>
                )}
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Briefcase className="h-4 w-4" />
                  <span>{instructor.years_experience} Years Exp.</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Joined: {new Date(instructor.date_joined).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex justify-center space-x-2 pt-4">
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4 mr-2" /> Edit Profile
                </Button>
                <Button size="sm">
                  <Settings className="h-4 w-4 mr-2" /> Settings
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <h4 className="text-3xl font-bold">{instructor.total_courses ? instructor.total_courses : 'No courses'}</h4>
                  <p className="text-sm text-muted-foreground">Courses Taught</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <h4 className="text-3xl font-bold">{instructor.total_students}</h4>
                  <p className="text-sm text-muted-foreground">Students Enrolled</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <h4 className="text-3xl font-bold">{instructor.years_experience}+</h4>
                  <p className="text-sm text-muted-foreground">Years Experience</p>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="courses">
              <TabsList className="w-full grid grid-cols-2 lg:grid-cols-3">
                <TabsTrigger value="courses">My Courses</TabsTrigger>
                <TabsTrigger value="students">Students & Progress</TabsTrigger>
                <TabsTrigger value="tools">Instructor Tools</TabsTrigger>
              </TabsList>

              <TabsContent value="courses" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>My Courses</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {instructor.courses.length > 0 ? (
                      <ul className="space-y-4">
                        {instructor.courses.map((course) => (
                          <li key={course.id} className="border p-4 rounded-lg flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <GraduationCap className="h-6 w-6 text-primary" />
                              <div>
                                <h4 className="font-semibold">{course.title}</h4>
                                <p className="text-sm text-muted-foreground">
                                  {course.students} students enrolled
                                </p>
                              </div>
                            </div>
                            <Button variant="outline" size="sm" onClick={() => router.push(`/api/instructor/courses/${course.id}`)}>
                              View Course <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <p>You have not created any courses yet.</p>
                        <Button className="mt-4" onClick={() => router.push('/api/instructor/courses/new')}>
                          Create New Course
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="students" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Enrolled Students</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {instructor.enrollments.length > 0 ? (
                      <ul className="space-y-4">
                        {instructor.enrollments.map((enrollment) => (
                          <li key={enrollment.id} className="border p-4 rounded-lg flex justify-between items-center">
                            <div>
                              <h4 className="font-semibold">{enrollment.student_name}</h4>
                              <p className="text-sm text-muted-foreground">
                                Course: {enrollment.course_title}
                              </p>
                            </div>
                            <Badge variant="secondary">{enrollment.status}</Badge>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <p>No students have enrolled in your courses yet.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="tools" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Instructor Tools</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Message Tool */}
                    <div className="border rounded-lg p-4 space-y-4">
                      <h4 className="font-semibold">Send Message to All Students</h4>
                      <MessageForm
                        courses={instructor.courses}
                        onSubmit={handleMessageSubmit}
                      />
                    </div>

                    {/* Certificate Tool */}
                    <div className="border rounded-lg p-4 space-y-4">
                      <h4 className="font-semibold">Award Certificate</h4>
                      <CertificateForm onSubmit={handleCertificateAward} />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
