import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Menu, X, ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { apiService } from '@/lib/api'
import { toast } from 'sonner'
import { formatKES } from '@/lib/utils'

interface Course {
  id: string
  title: string
  description: string
  instructor_name: string
  duration: number
  price: number
  category_name: string
  level: string
  student_count: number
}

interface PublicHeaderProps {
  onLoginClick: () => void
  onCourseSelect?: (course: Course) => void
}

export function PublicHeader({ onCourseSelect, onLoginClick }: PublicHeaderProps) {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [coursesHovered, setCoursesHovered] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await apiService.getCourses()
        if (!response.error) {
          setCourses(response.data?.slice(0, 6) || [])
        }
      } catch (error) {
        console.error('Error fetching courses:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [])

  const handleCourseClick = (course: Course) => {
    setCoursesHovered(false)
    setMobileMenuOpen(false)
    if (onCourseSelect) {
      onCourseSelect(course)
    } else {
      router.push(`/courses/${course.id}`)
    }
  }

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
    setMobileMenuOpen(false)
  }

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center space-x-2 group">
              <img src="/logo.jpg" alt="Roshan Logo" className="h-8 w-8 rounded" />
              <span className="text-xl font-bold transition-colors group-hover:text-primary">
                Roshan
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              {/* Courses Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setCoursesHovered(true)}
                onMouseLeave={() => setCoursesHovered(false)}
              >
                <button className="flex items-center space-x-1 text-sm font-medium transition-colors hover:text-primary cursor-pointer">
                  <span>Courses</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${coursesHovered ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {coursesHovered && (
                  <div className="absolute top-full left-0 w-96 bg-white border rounded-lg shadow-lg mt-2 p-4 z-50">
                    <div className="mb-3">
                      <h4 className="font-semibold text-sm text-gray-600 uppercase tracking-wider">
                        Featured Courses
                      </h4>
                    </div>

                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {loading ? (
                        <div className="flex items-center justify-center py-4">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
                        </div>
                      ) : courses.length > 0 ? (
                        courses.map((course) => (
                          <button
                            key={course.id}
                            onClick={() => handleCourseClick(course)}
                            className="w-full p-3 text-left rounded-lg hover:bg-gray-50 transition-colors border"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h5 className="font-medium text-sm text-gray-900 line-clamp-1">
                                {course.title}
                              </h5>
                              <Badge variant="secondary" className="ml-2 shrink-0 text-xs">
                                {course.level}
                              </Badge>
                            </div>

                            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                              {course.description}
                            </p>

                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <span>{course.instructor_name}</span>
                              <div className="flex items-center gap-2">
                                <span>{formatKES(course.price)}</span>
                                <span>•</span>
                                <span>{course.duration}w</span>
                              </div>
                            </div>
                          </button>
                        ))
                      ) : (
                        <p className="text-center text-gray-500 py-4">No courses available</p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t">
                      <button
                        onClick={() => {
                          setCoursesHovered(false)
                          router.push('/courses')
                        }}
                        className="w-full text-center text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                      >
                        View All Courses →
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => router.push('/about')}
                className="text-sm font-medium transition-colors hover:text-primary"
              >
                About
              </button>

              <button
                onClick={() => router.push('/instructors')}
                className="text-sm font-medium transition-colors hover:text-primary"
              >
                Instructors
              </button>
            </nav>

            {/* Desktop Auth Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              <Button variant="ghost" onClick={onLoginClick}>
                Sign In
              </Button>
              <Button onClick={onLoginClick}>
                Get Started
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-background border-t" style={{ top: '64px' }}>
          <div className="px-4 py-6 space-y-6 h-full overflow-y-auto">
            {/* Courses Section */}
            <div>
              <h3 className="font-semibold text-sm text-gray-600 uppercase tracking-wider mb-3">
                Courses
              </h3>
              <div className="space-y-2">
                {loading ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
                  </div>
                ) : courses.length > 0 ? (
                  courses.slice(0, 4).map((course) => (
                    <button
                      key={course.id}
                      onClick={() => handleCourseClick(course)}
                      className="w-full p-3 text-left rounded-lg hover:bg-gray-50 transition-colors border"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h5 className="font-medium text-sm text-gray-900 line-clamp-1">
                          {course.title}
                        </h5>
                        <Badge variant="secondary" className="ml-2 shrink-0 text-xs">
                          {course.level}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-1 mb-1">
                        {course.description}
                      </p>
                      <div className="text-xs text-gray-500">
                        {formatKES(course.price)} • {course.duration} weeks
                      </div>
                    </button>
                  ))
                ) : (
                  <p className="text-center text-gray-500 py-4">No courses available</p>
                )}

                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    router.push('/courses')
                  }}
                  className="w-full text-center text-sm font-medium text-primary hover:text-primary/80 transition-colors py-2"
                >
                  View All Courses →
                </button>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="space-y-4">
              <button
                onClick={() => {
                  setMobileMenuOpen(false)
                  router.push('/about')
                }}
                className="block w-full text-left px-3 py-2 text-base font-medium hover:text-primary hover:bg-accent rounded-md transition-colors"
              >
                About
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false)
                  router.push('/instructors')
                }}
                className="block w-full text-left px-3 py-2 text-base font-medium hover:text-primary hover:bg-accent rounded-md transition-colors"
              >
                Instructors
              </button>
            </div>

            {/* Auth Buttons */}
            <div className="border-t pt-6 space-y-3">
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onLoginClick()
                }}
              >
                Sign In
              </Button>
              <Button
                className="w-full justify-start"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onLoginClick()
                }}
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
