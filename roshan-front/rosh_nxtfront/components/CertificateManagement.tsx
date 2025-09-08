import { useState, useEffect } from 'react'
import { Card, CardContent } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Award, Download, Users, Search, Mail } from 'lucide-react'
import { apiService } from '@/lib/api'
import { toast } from 'sonner'

interface Certificate {
    id: string;
    course_title: string;
    student_name: string;
    issued_at: string;
    certificate_text: string;
    is_verified: boolean;
}

interface Student {
    id: string;
    name: string;
    email: string;
    enrolled_courses: number;
    avg_progress: number;
    date_joined: string;
}

interface Enrollment {
    id: string;
    student_name: string;
    course_title: string;
}


// Certificate Management Component
export function CertificateManagement() {
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)
  const [showAwardModal, setShowAwardModal] = useState(false)

  useEffect(() => {
    fetchCertificates()
  }, [])

  const fetchCertificates = async () => {
    try {
     const response = await apiService.get('/certificates/')
      if (!response.error) {
        setCertificates(response.data || [])
      }
    } catch (error) {
      console.error('Failed to fetch certificates:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAwardCertificate = async (enrollmentId: string, certificateText: string) => {
    try {
      const response = await apiService.post(`/courses/enrollment/${enrollmentId}/certificate/`, {
        certificate_text: certificateText
      })
      if (response.error) throw new Error(response.error)

      toast.success('Certificate awarded successfully!')
      setShowAwardModal(false)
      fetchCertificates()
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message)
      } else {
        toast.error('Failed to award certificate')
      }
    }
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
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Certificate Management</h3>
        <Dialog open={showAwardModal} onOpenChange={setShowAwardModal}>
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
            <AwardCertificateForm onSubmit={handleAwardCertificate} />
          </DialogContent>
        </Dialog>
      </div>

      {certificates.length > 0 ? (
        <div className="grid gap-4">
          {certificates.map((certificate) => (
            <Card key={certificate.id}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                     <h4 className="font-semibold">{certificate.course_title}</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Awarded to: {certificate.student_name}
                    </p>
                    <p className="text-sm text-muted-foreground mb-2">
                      Date: {new Date(certificate.issued_at).toLocaleDateString()}
                    </p>
                    <p className="text-sm">{certificate.certificate_text}</p>
                  </div>
                   <div className="flex items-center gap-2">
                    {certificate.is_verified && (
                      <Badge className="bg-green-100 text-green-800">Verified</Badge>
                    )}
                    <Button variant="outline" size="sm">
                       <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
               </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Certificates Yet</h3>
            <p className="text-muted-foreground">Award certificates to students upon course completion</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Student Management Component
export function StudentManagement() {
  const [students, setStudents] = useState<Student[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const response = await apiService.get('/instructor/students/')
      if (!response.error) {
        setStudents(response.data || [])
      }
    } catch (error) {
      console.error('Failed to fetch students:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Student Management</h3>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search students..."
               value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>
      </div>

      {filteredStudents.length > 0 ? (
        <div className="grid gap-4">
          {filteredStudents.map((student) => (
            <Card key={student.id}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex items-start gap-4">
                     <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                      {student.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                       <h4 className="font-semibold">{student.name}</h4>
                      <p className="text-sm text-muted-foreground mb-2">{student.email}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <span>Enrolled: {student.enrolled_courses} courses</span>
                         <span>•</span>
                        <span>Progress: {student.avg_progress}%</span>
                        <span>•</span>
                        <span>Joined: {new Date(student.date_joined).toLocaleDateString()}</span>
                       </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                       <Mail className="h-4 w-4 mr-2" />
                      Contact
                    </Button>
                    <Button size="sm">
                      View Profile
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Students Found</h3>
            <p className="text-muted-foreground">
              {searchTerm ? 'Try adjusting your search criteria' : 'Students will appear here once they enroll in your courses'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Award Certificate Form
interface AwardCertificateFormProps {
  onSubmit: (enrollmentId: string, certificateText: string) => void
}

function AwardCertificateForm({ onSubmit }: AwardCertificateFormProps) {
  const [formData, setFormData] = useState({
    enrollment_id: '',
    certificate_text: ''
  })
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])

   useEffect(() => {
    fetchCompletedEnrollments()
  }, [])

  const fetchCompletedEnrollments = async () => {
    try {
      const response = await apiService.get('/instructor/completed-enrollments/')
      if (!response.error) {
        setEnrollments(response.data || [])
      }
    } catch (error) {
      console.error('Failed to fetch enrollments:', error)
    }
  }

  const handleSubmit = () => {
    if (formData.enrollment_id && formData.certificate_text) {
     onSubmit(formData.enrollment_id, formData.certificate_text)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium">Student</label>
        <select
          value={formData.enrollment_id}
          onChange={(e) => setFormData({...formData, enrollment_id: e.target.value})}
          className="w-full mt-1 p-2 border rounded-md"
        >
          <option value="">Select student...</option>
           {enrollments.map((enrollment) => (
            <option key={enrollment.id} value={enrollment.id}>
              {enrollment.student_name} - {enrollment.course_title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-sm font-medium">Certificate Text</label>
         <Textarea
          value={formData.certificate_text}
          onChange={(e) => setFormData({...formData, certificate_text: e.target.value})}
          placeholder="This certifies that [Student Name] has successfully completed..."
          rows={4}
          className="mt-1"
        />
      </div>

      <Button onClick={handleSubmit} className="w-full">
        <Award className="h-4 w-4 mr-2" />
         Award Certificate
      </Button>
    </div>
  )
}
