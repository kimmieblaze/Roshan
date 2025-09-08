import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { ChevronLeft, ChevronRight, Clock, User, BookOpen, Calendar as CalendarIcon, MapPin, Bell } from 'lucide-react'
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
  venue_name?: string
  venue_address?: string
  venue_coordinates?: string
}

interface InstructorMessage {
  id: string
  instructor_name: string
  course_title: string
  period_name?: string
  title: string
  message: string
  is_urgent: boolean
  created_at: string
}

interface ScheduleProps {
  onCourseClick: (courseId: string) => void
  onEnroll: (courseId: string) => void
}

export function Schedule({ onCourseClick, onEnroll }: ScheduleProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [enrollments, setEnrollments] = useState<ScheduleEvent[]>([])
  const [messages, setMessages] = useState<InstructorMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week')
  const [showMessages, setShowMessages] = useState(false)

  useEffect(() => {
    Promise.all([fetchScheduleData(), fetchMessages()])
  }, [])

  const fetchScheduleData = async () => {
    try {
      setLoading(true)
      const response = await apiService.getEnrollmentSchedule()

      if (response.error) {
        throw new Error(response.error)
      }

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
        course_id: enrollment.course.id,
        venue_name: enrollment.period.venue_name,
        venue_address: enrollment.period.venue_address,
        venue_coordinates: enrollment.period.venue_coordinates
      }))

      setEnrollments(scheduleEvents)
    } catch (error) {
      toast.error('Failed to load schedule')
      console.error('Schedule fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMessages = async () => {
    try {
      const response = await apiService.get('/courses/student/messages/')
      if (!response.error) {
        setMessages(response.data || [])
      }
    } catch (error) {
      console.error('Messages fetch error:', error)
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

    return enrollments.filter(event => {
      const courseDays = event.days_of_week.split(',').map(d => d.trim())
      const isEventDay = courseDays.includes(dayName)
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

  const openVenueInMaps = (coordinates: string, address: string) => {
    if (coordinates) {
      const [lat, lng] = coordinates.split(',')
      window.open(`https://maps.google.com/?q=${lat},${lng}`, '_blank')
    } else if (address) {
      window.open(`https://maps.google.com/?q=${encodeURIComponent(address)}`, '_blank')
    }
  }

  const weekDates = getWeekDates(currentDate)
  const today = new Date()
  const unreadMessages = messages.filter(msg => msg.is_urgent).length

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

        <div className="flex items-center gap-2">
          <Button
            variant={showMessages ? "default" : "outline"}
            size="sm"
            onClick={() => setShowMessages(!showMessages)}
            className="relative"
          >
            <Bell className="h-4 w-4 mr-2" />
            Messages
            {unreadMessages > 0 && (
              <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs">
                {unreadMessages}
              </Badge>
            )}
          </Button>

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

      {/* Messages Panel */}
      {showMessages && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Instructor Messages
            </CardTitle>
          </CardHeader>
          <CardContent>
            {messages.length > 0 ? (
              <div className="space-y-4 max-h-64 overflow-y-auto">
                {messages.slice(0, 5).map((message) => (
                  <div key={message.id} className={`p-3 rounded-lg border ${message.is_urgent ? 'border-red-200 bg-red-50' : 'border-gray-200'}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{message.instructor_name}</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{message.course_title}</span>
                        {message.is_urgent && (
                          <Badge variant="destructive" className="text-xs">Urgent</Badge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(message.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="font-medium text-sm mb-1">{message.title}</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2">{message.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">No messages from instructors</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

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
                  <div>{date.toLocaleDateString('en-US', { weekday: 'short' })
                  }</div>
                  <div className="text-lg font-medium">{date.getDate()}</div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {events.length > 0 ? (
                  <div className="space-y-2">
                    {events.map((event) => (
                      <div
                        key={event.id}
                        className="p-2 rounded-lg border border-border hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => onCourseClick(event.course_id)}
                      >
                        <div className="font-medium text-sm">{event.course_title}</div>
                        <div className="flex items-center text-xs text-muted-foreground mt-1">
                          <Clock className="h-3 w-3 mr-1" />
                          {formatTime(event.start_time)} - {formatTime(event.end_time)}
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground mt-1">
                          <User className="h-3 w-3 mr-1" />
                          {event.instructor_name}
                        </div>
                        {event.venue_name && (
                          <div
                            className="flex items-center text-xs text-muted-foreground mt-1 cursor-pointer hover:underline"
                            onClick={(e) => {
                              e.stopPropagation();
                              openVenueInMaps(event.venue_coordinates!, event.venue_address!);
                            }}
                          >
                            <MapPin className="h-3 w-3 mr-1" />
                            {event.venue_name}
                          </div>
                        )}
                        <Badge variant="outline" className={`text-xs mt-1 ${getStatusColor(event.status)}`}>
                          {event.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8 text-sm">
                    No classes scheduled
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
