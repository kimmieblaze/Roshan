'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { ChevronLeft, ChevronRight, Bell } from 'lucide-react'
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

// Interface to type the raw API response for enrollments
interface EnrollmentResponse {
  id: string;
  status: string;
  course: {
    id: string;
    title: string;
    instructor_name: string;
    start_date: string;
    end_date: string;
  };
  period: {
    id: string;
    name: string;
    start_time: string;
    end_time: string;
    days_of_week: string;
    venue_name?: string;
    venue_address?: string;
    venue_coordinates?: string;
  };
}

export function Schedule(){
  const [currentDate, setCurrentDate] = useState(new Date())
  const [enrollments, setEnrollments] = useState<ScheduleEvent[]>([])
  const [messages, setMessages] = useState<InstructorMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week')
  const [showMessages, setShowMessages] = useState(false)

  const fetchScheduleData = useCallback(async () => {
    try {
      setLoading(true)
      const response = await apiService.getEnrollmentSchedule()
      if (response.error) {
        throw new Error(response.error)
      }
      const scheduleEvents: ScheduleEvent[] = (response.data || []).map((enrollment: EnrollmentResponse) => ({
        id: enrollment.id,
        course_title: enrollment.course.title,
        instructor_name: enrollment.course.instructor_name,
        period_name: enrollment.period.name,
        start_time: enrollment.period.start_time,
        end_time: enrollment.period.end_time,
        days_of_week: enrollment.period.days_of_week,
        course_start_date: enrollment.course.start_date,
        course_end_date: enrollment.course.end_date,
        status: enrollment.status as 'enrolled' | 'completed' | 'cancelled',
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
  }, [])

  const fetchMessages = useCallback(async () => {
    try {
      const response = await apiService.get('/courses/student/messages/')
      if (!response.error) {
        // Here, we assume the API response for messages matches the InstructorMessage interface
        setMessages(response.data || [])
      }
    } catch (error) {
      console.error('Messages fetch error:', error)
    }
  }, [])

  useEffect(() => {
    Promise.all([fetchScheduleData(), fetchMessages()])
  }, [fetchScheduleData, fetchMessages])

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
    // This is where you would filter events based on the date
    return enrollments.filter(enrollment => {
      const days = enrollment.days_of_week.split(',').map(d => d.trim());
      const dayMap: { [key: string]: number } = { 'Sun': 0, 'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6 };
      return days.some(day => dayMap[day] === date.getDay());
    });
  };

  const renderWeekView = () => {
    const weekDates = getWeekDates(currentDate);

    return (
      <div className="grid grid-cols-7 gap-2">
        {weekDates.map((day, index) => (
          <div key={index} className="space-y-2">
            <div className="text-center font-medium">
              {day.toLocaleDateString('en-US', { weekday: 'short' })}
            </div>
            <div className="text-center text-sm text-muted-foreground">
              {day.getDate()}
            </div>
            <div className="space-y-2">
              {getDayEvents(day).map(event => (
                <Card key={event.id} className="p-2">
                  <div className="text-sm font-semibold">{event.course_title}</div>
                  <div className="text-xs text-muted-foreground">{event.period_name}</div>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderMonthView = () => {
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const numDays = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();

    const daysArray = Array.from({ length: numDays }, (_, i) => i + 1);

    return (
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: startDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} className="p-2"></div>
        ))}
        {daysArray.map((day) => {
          const dayDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
          const events = getDayEvents(dayDate);

          return (
            <div key={day} className="border rounded-md p-2 space-y-1">
              <div className="font-semibold text-sm">{day}</div>
              {events.map(event => (
                <Badge key={event.id} className="w-full text-center">
                  {event.period_name}
                </Badge>
              ))}
            </div>
          );
        })}
      </div>
    );
  };

  const hasMessages = messages.length > 0;
  const urgentMessagesCount = messages.filter(msg => msg.is_urgent).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-6">My Schedule & Messages</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Main Schedule View */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">{viewMode === 'week' ? 'Weekly Schedule' : 'Monthly Schedule'}</h2>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="icon" onClick={() => navigateWeek('prev')}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="font-medium">
                  {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
                <Button variant="outline" size="icon" onClick={() => navigateWeek('next')}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <Select value={viewMode} onValueChange={(value) => setViewMode(value as 'week' | 'month')}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Week</SelectItem>
                  <SelectItem value="month">Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-muted-foreground">Loading schedule...</p>
              </div>
            ) : enrollments.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <p>No enrolled courses found.</p>
                <Button className="mt-4" onClick={() => onEnroll('')}>Enroll in a Course</Button>
              </div>
            ) : (
              viewMode === 'week' ? renderWeekView() : renderMonthView()
            )}
          </div>

          {/* Messages & Notifications */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Instructor Messages</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowMessages(!showMessages)}>
                  <Bell className="h-5 w-5" />
                  {urgentMessagesCount > 0 && (
                    <Badge variant="destructive" className="ml-1 h-5 w-5 p-0 text-xs animate-pulse">
                      {urgentMessagesCount > 9 ? '9+' : urgentMessagesCount}
                    </Badge>
                  )}
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {showMessages && messages.length > 0 ? (
                  messages.map(message => (
                    <Card key={message.id} className={`p-4 ${message.is_urgent ? 'border-l-4 border-red-500' : ''}`}>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{message.title}</h4>
                        <Badge variant={message.is_urgent ? 'destructive' : 'secondary'}>
                          {message.is_urgent ? 'Urgent' : 'Normal'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{message.message}</p>
                      <div className="mt-2 text-xs text-right text-gray-400">
                        {new Date(message.created_at).toLocaleString()}
                      </div>
                    </Card>
                  ))
                ) : (
                  <p className="text-sm text-center text-muted-foreground">
                    {hasMessages ? 'Click the bell icon to view messages.' : 'No new messages.'}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
