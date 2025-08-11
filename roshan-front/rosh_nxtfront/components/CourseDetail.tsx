import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Progress } from './ui/progress'
import { Separator } from './ui/separator'
import { Clock, Users, Star, DollarSign, Calendar, BookOpen, Award, CheckCircle, ArrowLeft } from 'lucide-react'
import { ImageWithFallback } from './figma/ImageWithFallback'
import { formatKES } from '@/lib/utils'

interface Course {
  id: string
  title: string
  description: string
  instructor_name: string
  duration: string
  student_count: number
  average_rating: number
  price: number
  category_name: string
  image: string
  start_date: string
  end_date: string
  schedule: string
  prerequisites_list?: string[]
  instructor: {
    id: number
    full_name: string
    bio?: string
    avatar?: string
  }
  category: {
    id: number
    name: string
    description?: string
  }
  reviews: Array<{
    id: number
    rating: number
    comment: string
    created_at: string
    student_name: string
  }>
  periods: Array<{
    id: number
    name: string
    start_time: string
    end_time: string
    days_of_week: string
    max_students: number
    enrolled_count: number
    is_full: boolean
  }>
}

interface CourseDetailProps {
  course: Course
  onBack: () => void
  onEnroll: (courseId: string) => void
  backLabel?: string
}

// Mock syllabus data - you can move this to API later
const syllabus = [
  {
    week: 1,
    title: "Introduction and Setup",
    topics: ["Course overview", "Development environment setup", "Basic concepts"],
    duration: "3 hours"
  },
  {
    week: 2,
    title: "Core Fundamentals",
    topics: ["Key principles", "Best practices", "Hands-on exercises"],
    duration: "4 hours"
  },
  {
    week: 3,
    title: "Advanced Concepts",
    topics: ["Complex scenarios", "Real-world applications", "Case studies"],
    duration: "4 hours"
  },
  {
    week: 4,
    title: "Project Development",
    topics: ["Planning", "Implementation", "Testing"],
    duration: "5 hours"
  }
]

export function CourseDetail({ course, onBack, onEnroll, backLabel = "Back to Courses" }: CourseDetailProps) {
  const [selectedTab, setSelectedTab] = useState('overview')

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
    }).format(price)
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

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        {backLabel}
      </Button>

      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="aspect-video relative overflow-hidden rounded-lg">
            <ImageWithFallback
              src={course.image_upload}
              alt={course.title}
              width={400}
              height={250}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{course.category_name}</Badge>
            </div>

            <h1 className="text-3xl font-bold">{course.title}</h1>
            <p className="text-lg text-muted-foreground">{course.description}</p>
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>{course.student_count || 0} students</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span>{course.average_rating || 0} rating</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{course.duration}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <span>Instructor:</span>
              <span className="font-medium">{course.instructor_name || course.instructor?.full_name}</span>
            </div>
          </div>
        </div>

        {/* Enrollment Card */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl">{formatKES(course.price)}</CardTitle>
                <Badge variant="destructive">Limited Time</Badge>
              </div>
              <CardDescription>Step into the future, where data meets destiny.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Start Date
                  </span>
                  <span>{new Date(course.start_date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    End Date
                  </span>
                  <span>{new Date(course.end_date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Schedule
                  </span>
                  <span className="text-sm text-right">{course.schedule}</span>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <h4 className="font-medium">What you'll get:</h4>
                <ul className="space-y-1 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Access to course materials</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Certificate of completion</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Direct instructor support</span>
                  </li>
                </ul>
              </div>

              <p className="text-xs text-center text-muted-foreground">
                Hit Enroll Now and transform potential into power.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Course Details Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="syllabus">Syllabus</TabsTrigger>
          <TabsTrigger value="instructor">Instructor</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{course.description}</p>
            </CardContent>
          </Card>

          {course.prerequisites_list && course.prerequisites_list.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Prerequisites</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {course.prerequisites_list.map((prereq, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4" />
                      <span>{prereq}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Available Periods */}
          {course.periods && course.periods.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Available Class Schedules</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {course.periods.map(period => (
                    <div key={period.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium">{period.name}</h4>
                        <Badge variant={period.is_full ? 'destructive' : 'secondary'}>
                          {period.enrolled_count}/{period.max_students} enrolled
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>{formatTime(period.start_time)} - {formatTime(period.end_time)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDaysOfWeek(period.days_of_week)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="syllabus" className="space-y-4">
          {syllabus.map((week, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Week {week.week}: {week.title}</CardTitle>
                  <Badge variant="outline">{week.duration}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1">
                  {week.topics.map((topic, topicIndex) => (
                    <li key={topicIndex} className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="instructor" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{course.instructor?.full_name || course.instructor_name}</CardTitle>
              <CardDescription>Senior Instructor &amp; Industry Expert</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                {course.instructor?.bio ||
                 `${course.instructor?.full_name || course.instructor_name} is a seasoned professional with extensive experience in the field. They have worked with top companies and have taught thousands of students worldwide.`}
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span>Expert Instructor</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4" />
                  <span>Highly rated</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  <span>Industry certified</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  <span>Professional courses</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Student Reviews</h3>
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold">{course.average_rating || 0}</span>
              <span className="text-muted-foreground">({course.reviews?.length || 0} reviews)</span>
            </div>
          </div>

          {course.reviews && course.reviews.length > 0 ? (
            course.reviews.map(review => (
              <Card key={review.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{review.student_name}</span>
                      <div className="flex">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm">{review.comment}</p>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">No reviews yet. Be the first to review this course!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
