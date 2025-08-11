import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'
import { Label } from './ui/label'
import { Separator } from './ui/separator'
import { CheckCircle, Calendar, Clock, DollarSign, Users, X } from 'lucide-react'
import { apiService } from '@/lib/api'
import { toast } from 'sonner'

interface Period {
  id: number
  name: string
  start_time: string
  end_time: string
  days_of_week: string
  max_students: number
  enrolled_count: number
  is_full: boolean
}

interface Course {
  id: string
  title: string
  instructor: {
    id: number
    full_name: string
    bio?: string
    avatar?: string
  }
  price: number
  start_date: string
  end_date: string
  periods: Period[]
}

interface EnrollmentFlowProps {
  course: Course
  onComplete: (periodId: string) => void
  onCancel: () => void
}

export function EnrollmentFlow({ course, onComplete, onCancel }: EnrollmentFlowProps) {
  const [step, setStep] = useState(1)
  const [selectedPeriod, setSelectedPeriod] = useState<string>('')
  const [isEnrolling, setIsEnrolling] = useState(false)
  const [periods, setPeriods] = useState<Period[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (course.periods) {
      setPeriods(course.periods.filter(period => !period.is_full))
    }
  }, [course])

  const handleNext = () => {
    if (step === 1 && selectedPeriod) {
      setStep(2)
    }
  }

  const handleEnroll = async () => {
    if (!selectedPeriod) return

    setIsEnrolling(true)
    try {
      const response = await apiService.enrollInCourse(course.id, selectedPeriod)

      if (response.error) {
        throw new Error(response.error)
      }

      toast.success(`Successfully enrolled in ${course.title}!`)
      onComplete(selectedPeriod)
      setStep(3)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Enrollment failed')
    } finally {
      setIsEnrolling(false)
    }
  }

  const selectedPeriodData = periods.find(p => p.id.toString() === selectedPeriod)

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

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
    }).format(price)
  }

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Enroll in {course.title}
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
          <DialogDescription>
            Choose your class schedule and complete your registration
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: Period Selection */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Instructor: {course.instructor.full_name}</span>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Select Your Class Schedule</h3>

              {periods.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No available periods for this course at the moment.</p>
                  <Button variant="outline" onClick={onCancel} className="mt-4">
                    Close
                  </Button>
                </div>
              ) : (
                <RadioGroup value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  {periods.map((period) => (
                    <div key={period.id} className="relative">
                      <Label
                        htmlFor={period.id.toString()}
                        className="cursor-pointer block"
                      >
                        <Card className={`transition-all hover:shadow-md ${
                          selectedPeriod === period.id.toString() ? 'ring-2 ring-primary' : ''
                        }`}>
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <RadioGroupItem value={period.id.toString()} id={period.id.toString()} />
                                <div>
                                  <CardTitle className="text-lg flex items-center gap-2">
                                    {period.name}
                                    {period.enrolled_count >= period.max_students * 0.8 && (
                                      <Badge variant="destructive">
                                        Almost Full
                                      </Badge>
                                    )}
                                  </CardTitle>
                                  <CardDescription>
                                    {formatDaysOfWeek(period.days_of_week)}
                                  </CardDescription>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm text-muted-foreground">
                                  {period.max_students - period.enrolled_count} spots left
                                </div>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm">
                                  <Clock className="h-4 w-4" />
                                  <span>
                                    {formatTime(period.start_time)} - {formatTime(period.end_time)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <Calendar className="h-4 w-4" />
                                  <span>{formatDaysOfWeek(period.days_of_week)}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <Users className="h-4 w-4" />
                                  <span>{period.enrolled_count}/{period.max_students} enrolled</span>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}
            </div>

            {periods.length > 0 && (
              <div className="flex justify-end">
                <Button
                  onClick={handleNext}
                  disabled={!selectedPeriod}
                  size="lg"
                >
                  Continue to Enrollment
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Confirmation & Payment */}
        {step === 2 && selectedPeriodData && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Confirm Your Enrollment</h3>
              <p className="text-muted-foreground">
                Please review your selection before completing enrollment
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Enrollment Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium">Course</h4>
                    <p className="text-sm">{course.title}</p>
                  </div>
                  <div>
                    <h4 className="font-medium">Instructor</h4>
                    <p className="text-sm">{course.instructor.full_name}</p>
                  </div>
                  <div>
                    <h4 className="font-medium">Schedule</h4>
                    <p className="text-sm">{selectedPeriodData.name}</p>
                  </div>
                  <div>
                    <h4 className="font-medium">Time</h4>
                    <p className="text-sm">
                      {formatTime(selectedPeriodData.start_time)} - {formatTime(selectedPeriodData.end_time)}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium">Days</h4>
                    <p className="text-sm">{formatDaysOfWeek(selectedPeriodData.days_of_week)}</p>
                  </div>
                  <div>
                    <h4 className="font-medium">Duration</h4>
                    <p className="text-sm">
                      {new Date(course.start_date).toLocaleDateString()} - {' '}
                      {new Date(course.end_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Course Fee</span>
                    <span>{formatPrice(course.price)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>{formatPrice(course.price)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button
                onClick={handleEnroll}
                disabled={isEnrolling}
                size="lg"
              >
                {isEnrolling ? 'Processing...' : `Complete Enrollment (${formatPrice(course.price)})`}
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Success */}
        {step === 3 && selectedPeriodData && (
          <div className="text-center space-y-6 py-8">
            <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-semibold">Enrollment Successful!</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Welcome to {course.title}! You'll receive a confirmation email with course details and access instructions.
              </p>
            </div>

            <Card className="max-w-md mx-auto">
              <CardContent className="pt-6 space-y-3">
                <div className="flex justify-between">
                  <span>Course starts:</span>
                  <span className="font-medium">
                    {new Date(course.start_date).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Schedule:</span>
                  <span className="font-medium">{selectedPeriodData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total paid:</span>
                  <span className="font-medium">{formatPrice(course.price)}</span>
                </div>
              </CardContent>
            </Card>

            <Button onClick={onCancel} size="lg">
              Go to Dashboard
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
