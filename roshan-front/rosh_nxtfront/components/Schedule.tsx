import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { ChevronLeft, ChevronRight, Clock, User, BookOpen, Calendar as CalendarIcon } from 'lucide-react'
import { apiService } from '@/lib/api'
import { toast } from 'sonner'

interface ScheduleEvent {
  id: string
  course_title: string
  instructor_name: string
  period_name: string
  start_time: string
  end_time: string
  days_of_week: string
  course_start_date: string
  course_end_date: string
  status: 'enrolled' | 'completed' | 'cancelled'
  course_id: string
}

interface ScheduleProps {
  onCourseClick: (courseId: string) => void
  onEnroll: (courseId: string) => void
}

export function Schedule({ onCourseClick, onEnroll }: ScheduleProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [enrollments, setEnrollments] = useState<ScheduleEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week')

  useEffect(() => {
    fetchScheduleData()
  }, [])

  const fetchScheduleData = async () => {
    try {
      setLoading(true)
      const response = await apiService.getEnrollmentSchedule()

      if (response.error) {
        throw new Error(response.error)
      }

      // Transform enrollment data into schedule events
      const scheduleEvents: ScheduleEvent[] = (response.data || []).map((enrollment: any) => ({
        id: enrollment.id,
        course_title: enrollment.course.title,
        instructor_name: enrollment.course.instructor_name,
        period_name: enrollment.period.name,
        start_time: enrollment.period.start_time,
        end_time: enrollment.period.end_time,
        days_of_week: enrollment.period.days_of_week,
        course_start_date: enrollment.course.start_date,
        course_end_date: enrollment.course.end_date,
        status: enrollment.status,
        course_id: enrollment.course.id
      }))

      setEnrollments(scheduleEvents)
    } catch (error) {
      toast.error('Failed to load schedule')
      console.error('Schedule fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  const getWeekDates = (date: Date) => {
    const week = []
    const startOfWeek = new Date(date)
    const day = startOfWeek.getDay()
    const diff = startOfWeek.getDate() - day
    startOfWeek.setDate(diff)

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek)
      day.setDate(startOfWeek.getDate() + i)
      week.push(day)
    }
    return week
  }

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7))
    setCurrentDate(newDate)
  }

  const getDayEvents = (date: Date) => {
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
    const dayMap: { [key: string]: string } = {
      'Sunday': 'Sun',
      'Monday': 'Mon',
      'Tuesday': 'Tue',
      'Wednesday': 'Wed',
      'Thursday': 'Thu',
      'Friday': 'Fri',
      'Saturday': 'Sat'
    }

    return enrollments.filter(event => {
      // Check if this day is included in the course days
      const courseDays = event.days_of_week.split(',').map(d => d.trim())
      const isEventDay = courseDays.includes(dayName)

      // Check if the date falls within the course duration
      const courseStart = new Date(event.course_start_date)
      const courseEnd = new Date(event.course_end_date)
      const isWithinCourse = date >= courseStart && date <= courseEnd

      return isEventDay && isWithinCourse && event.status === 'enrolled'
    })
  }

  const formatTime = (time: string) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'enrolled':
        return 'bg-green-100 border-green-300 text-green-800'
      case 'completed':
        return 'bg-blue-100 border-blue-300 text-blue-800'
      case 'cancelled':
        return 'bg-gray-100 border-gray-300 text-gray-600'
      default:
        return 'bg-gray-100 border-gray-300 text-gray-800'
    }
  }

  const weekDates = getWeekDates(currentDate)
  const today = new Date()

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading your schedule...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => navigateWeek('prev')}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-xl font-semibold min-w-[200px] text-center">
              {currentDate.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
                day: 'numeric'
              })} Week
            </h2>
            <Button variant="outline" size="icon" onClick={() => navigateWeek('next')}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <Button variant="outline" onClick={() => setCurrentDate(new Date())}>
            Today
          </Button>
        </div>

        <div className="flex gap-2">
          <Select value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Week View</SelectItem>
              <SelectItem value="month">Month View</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 items-center text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
          <span>Enrolled</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded"></div>
          <span>Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-100 border border-gray-300 rounded"></div>
          <span>Cancelled</span>
        </div>
      </div>

      {/* Week View */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {weekDates.map((date, index) => {
          const events = getDayEvents(date)
          const isToday = date.toDateString() === today.toDateString()
          const isPast = date < today

          return (
            <Card key={index} className={`min-h-[300px] ${isToday ? 'ring-2 ring-primary' : ''}`}>
              <CardHeader className="pb-3">
                <CardTitle className={`text-center text-sm ${isToday ? 'text-primary' : isPast ? 'text-muted-foreground' : ''}`}>
                  <div>{date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                  <div className={`text-lg ${isToday ? 'font-bold' : ''}`}>
                    {date.getDate()}
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {events.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    No classes scheduled
                  </p>
                ) : (
                  events.map(event => (
                    <div
                      key={`${event.id}-${date.toISOString()}`}
                      className={`p-3 rounded-lg border cursor-pointer hover:shadow-sm transition-shadow ${getStatusColor(event.status)}`}
                      onClick={() => onCourseClick(event.course_id)}
                    >
                      <div className="space-y-2">
                        <h4 className="font-medium text-xs leading-tight line-clamp-2">
                          {event.course_title}
                        </h4>

                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{formatTime(event.start_time)} - {formatTime(event.end_time)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            <span className="truncate">{event.instructor_name}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <CalendarIcon className="h-3 w-3" />
                            <span className="truncate">{event.period_name}</span>
                          </div>
                        </div>

                        <Badge
                          variant={event.status === 'enrolled' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Upcoming Classes Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            This Week's Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {enrollments
              .filter(event => {
                // Get all events for this week
                const weekStart = weekDates[0]
                const weekEnd = weekDates[6]
                const courseStart = new Date(event.course_start_date)
                const courseEnd = new Date(event.course_end_date)

                // Check if course is active during this week
                return courseStart <= weekEnd && courseEnd >= weekStart && event.status === 'enrolled'
              })
              .map(event => {
                // Calculate which days this week the class occurs
                const eventDays = event.days_of_week.split(',').map(d => d.trim())
                const thisWeekClasses = weekDates.filter(date => {
                  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
                  const courseStart = new Date(event.course_start_date)
                  const courseEnd = new Date(event.course_end_date)
                  return eventDays.includes(dayName) && date >= courseStart && date <= courseEnd
                })

                return thisWeekClasses.map((classDate, index) => (
                  <div key={`${event.id}-${classDate.toISOString()}`} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{event.course_title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {classDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })} • {formatTime(event.start_time)} - {formatTime(event.end_time)} • {event.instructor_name}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary">{event.period_name}</Badge>
                      <Button size="sm" variant="outline" onClick={() => onCourseClick(event.course_id)}>
                        View Course
                      </Button>
                    </div>
                  </div>
                ))
              })
              .flat()}

            {enrollments.filter(e => e.status === 'enrolled').length === 0 && (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold">No Active Enrollments</h3>
                <p className="text-muted-foreground mb-4">You don't have any active course enrollments yet.</p>
                <Button onClick={() => onEnroll('browse')}>
                  Browse Courses
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
