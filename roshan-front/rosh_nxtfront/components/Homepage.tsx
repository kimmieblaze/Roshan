import { useState } from 'react'
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Input } from './ui/input'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from './ui/select'
import {
  Clock, Users, DollarSign, Calendar,
  BookOpen, Award, Target, ArrowRight
} from 'lucide-react'
import { ImageWithFallback } from './figma/ImageWithFallback'
import { formatKES } from '@/lib/utils'

interface Course {
  id: string
  title: string
  description: string
  instructor: string
  duration: string
  students: number
  price: number
  category: string
  image: string
  startDate: string
  endDate: string
  schedule: string
  prerequisites?: string[]
}

interface HomepageProps {
  courses?: Course[]
  onCourseSelect: (course: Course) => void
  onEnrollClick: (courseId: string) => void
  onLoginClick: () => void
}

function formatStartDate(date: string | null | undefined): string {
  if (!date) return 'TBA'
  const parsed = new Date(date)
  return isNaN(parsed.getTime())
    ? 'TBA'
    : parsed.toLocaleDateString('en-KE', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
}

export function Homepage({
  courses = [], onCourseSelect, onEnrollClick, onLoginClick
}: HomepageProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [showAllCourses, setShowAllCourses] = useState(false)

  const categories = ['all', ...Array.from(new Set(courses.map(course => course.category)))]

  const instructorCount = new Set(courses.map(c => c.instructor_name)).size;

  const totalStudents = courses.reduce((sum, course) => sum + course.student_count, 0);

  const filteredCourses = courses
    .filter(course => {
      const matchesSearch =
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.instructor.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCategory = categoryFilter === 'all' || course.category === categoryFilter
      return matchesSearch && matchesCategory
    })
    .slice(0, showAllCourses ? undefined : 6)

  const stats = [
    { label: 'Active Students', value: `${totalStudents}`, icon: Users },
    { label: 'Expert Instructors', value: `${instructorCount}`, icon: Award },
    { label: 'Satisfaction Rate', value: '95%', icon: Target },
    { label: 'Available Courses', value: `${courses.length}`, icon: BookOpen }
  ]

  const features = [
    {
      title: 'Expert-Led Instruction',
      description: 'Learn from professionals with years of real-world experience',
      icon: Award
    },
    {
      title: 'Structured Schedule',
      description: 'Attend in-person classes held at specific times for focused, interactive learning',
      icon: Clock
    },
    {
      title: 'Career Support',
      description: 'Get job placement assistance and career guidance throughout your journey',
      icon: Target
    },
    {
      title: 'Community Access',
      description: 'Join a vibrant community of learners and network with peers',
      icon: Users
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50"></div>
        <div className="relative container mx-auto px-4 py-20 text-center space-y-8 max-w-4xl">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Transform Your Future with Roshan
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Master in-demand skills with expert-led courses, hands-on projects, and personalized career support.
            Join thousands of learners who've already transformed their careers.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' })}>
              Explore Courses <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" onClick={onLoginClick}>
              Sign In
            </Button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mt-16">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 text-center max-w-2xl mb-16">
          <h2 className="text-3xl font-bold mb-4">Why Choose Roshan?</h2>
          <p className="text-muted-foreground">
            We're committed to providing the best learning experience with industry-relevant curriculum and expert support.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 container mx-auto px-4">
          {features.map((feature, index) => (
            <Card key={index} className="text-center">
              <CardContent className="p-6">
                <div className="w-12 h-12 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Courses Section */}
      <section id="courses" className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Featured Courses</h2>
            <p className="text-muted-foreground">
              Discover our most popular courses designed by industry experts to help you achieve your career goals.
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center mb-12">
            <Input
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
              {categories.map((category, index) => (
                <SelectItem key={`${category}-${index}`} value={category}>
                {category === 'all' ? 'All Categories' : category}
                </SelectItem>
              ))}
              </SelectContent>
            </Select>
          </div>

          {/* Course Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map(course => (
              <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video relative overflow-hidden">
                  <ImageWithFallback
                    src={course.image_upload}
                    alt={course.title}
                    width={400}
                    height={250}
                    className="w-full h-full object-cover"
                  />
                  <Badge className="absolute top-2 right-2" variant="outline">
                    {course.category}
                  </Badge>
                </div>
                <CardHeader className="pb-4">
                  <CardTitle
                    className="line-clamp-2 hover:text-primary transition-colors cursor-pointer"
                    onClick={() => onCourseSelect(course)}
                  >
                    {course.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {course.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>by {course.instructor_name}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{course.duration} weeks</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>{course.students ? course.students.toLocaleString() : '0'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold">{formatKES(course.price)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Starts {formatStartDate(course.start_date)}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={() => onCourseSelect(course)}>
                      Learn More
                    </Button>
                    <Button className="flex-1" onClick={() => onEnrollClick(course.id)}>
                      Enroll Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Show All */}
          {!showAllCourses && courses.length > 6 && (
            <div className="text-center mt-12">
              <Button variant="outline" size="lg" onClick={() => setShowAllCourses(true)}>
                View All Courses ({courses.length - 6} more)
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-center">
        <div className="container mx-auto px-4 max-w-2xl space-y-6">
          <h2 className="text-3xl font-bold">Ready to Start Your Learning Journey?</h2>
          <p className="text-lg opacity-90">
            Join thousands of students who have already transformed their careers with our expert-led courses.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" onClick={onLoginClick}>
              Get Started Today
            </Button>
            <Button size="lg" variant="secondary" onClick={() => document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' })}>
              Browse Courses
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/30 py-12">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Roshan</h3>
            <p className="text-sm text-muted-foreground">
              Empowering learners worldwide with industry-relevant skills and expert instruction.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="font-medium">Courses</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Programming</li>
              <li>Data Science</li>
              <li>Design</li>
              <li>Marketing</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="font-medium">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Help Center</li>
              <li>Contact Us</li>
              <li>Community</li>
              <li>FAQ</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="font-medium">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>About Us</li>
              <li>Careers</li>
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
            </ul>
          </div>
        </div>
        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 Roshan. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
