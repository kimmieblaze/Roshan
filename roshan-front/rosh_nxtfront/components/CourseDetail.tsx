import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Separator } from './ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import {
  Clock, Users, Calendar, Star, ArrowLeft,
  Award, Target, CheckCircle, MapPin, User, GraduationCap, Play
} from 'lucide-react'
import { formatKES } from '@/lib/utils'
import Image from "next/image"

interface Period {
  id: number
  name: string
  start_time: string
  end_time: string
  days_of_week: string
  formatted_days: string
  max_students: number
  enrolled_count: number
   is_full: boolean
  venue_name: string
  venue_address: string
  venue_coordinates: string
}

interface Review {
    rating: number;
    student_name: string;
    created_at: string;
    comment: string;
}

interface Course {
  id: string
  title: string
  description: string
  instructor: {
    id: number
    full_name: string
    bio?: string
    avatar?: string
  }
  category: {
    id: number
    name: string
  }
  level: string
  duration: number
  price: number
  image: string
  image_upload?: string
  start_date: string
  end_date: string
  prerequisites_list: string[]
  average_rating: number
  student_count: number
  reviews: Review[]
  periods: Period[]
}

interface CourseDetailProps {
  course: Course
  onBack: () => void
  onEnroll: () => void
}

export function CourseDetail({ course, onBack, onEnroll }: CourseDetailProps) {
  const [selectedTab, setSelectedTab] = useState('overview')

  const formatTime = (time: string) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  const availablePeriods = course.periods?.filter(period => !period.is_full) || []

  return (
    <div className="min-h-screen bg-background">

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
             </Button>
            <div>
              <h1 className="text-3xl font-bold mt-2">{course.title}</h1>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Course Image */}
              <div className="aspect-video rounded-lg overflow-hidden bg-gradient-to-br from-blue-100 to-purple-100 relative group">
                <Image
                  src={course.image_upload || course.image}
                  alt={course.title}
                  width={800}
                  height={450}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                     target.src = course.image
                  }}
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button size="lg" className="bg-white/90 text-black hover:bg-white">
                     <Play className="h-5 w-5 mr-2" />
                    Preview Course
                  </Button>
                </div>
              </div>

              {/* Tabs */}
               <div className="border-b">
                <div className="flex space-x-8">
                  {['overview', 'schedule', 'instructor', 'reviews'].map((tab) => (
                    <button
                      key={tab}
                       onClick={() => setSelectedTab(tab)}
                      className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
                        selectedTab === tab
                          ? 'border-primary text-primary'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {tab}
                     </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="min-h-[400px]">
                 {selectedTab === 'overview' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold mb-3">About This Course</h3>
                     <p className="text-muted-foreground leading-relaxed">{course.description}</p>
                    </div>

                    {course.prerequisites_list.length > 0 && (
                      <div>
                        <h3 className="text-xl font-semibold mb-3">Prerequisites</h3>
                         <ul className="space-y-2">
                          {course.prerequisites_list.map((prereq, index) => (
                            <li key={index} className="flex items-center gap-2">
                               <CheckCircle className="h-4 w-4 text-green-500" />
                              <span>{prereq}</span>
                            </li>
                           ))}
                        </ul>
                      </div>
                    )}

                    <div>
                       <h3 className="text-xl font-semibold mb-3">What You&apos;ll Learn</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          'Practical hands-on experience',
                           'Industry-relevant skills',
                          'Real-world projects',
                          'Career guidance and support',
                           'Certificate upon completion',
                          'Access to learning community'
                        ].map((benefit, index) => (
                          <div key={index} className="flex items-center gap-2">
                                   <Target className="h-4 w-4 text-primary" />
                            <span>{benefit}</span>
                          </div>
                        ))}
                       </div>
                    </div>
                  </div>
                )}

                {selectedTab === 'schedule' && (
                   <div className="space-y-6">
                    <h3 className="text-xl font-semibold">Available Schedules</h3>

                    {availablePeriods.length > 0 ? (
                      <div className="grid gap-4">
                        {availablePeriods.map((period) => (
                          <Card key={period.id} className="hover:shadow-md transition-shadow">
                           <CardContent className="p-6">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                   <h4 className="font-semibold text-lg">{period.name}</h4>
                                  <p className="text-muted-foreground">{period.formatted_days}</p>
                                </div>
                                 <Badge variant={period.enrolled_count >= period.max_students * 0.8 ? "destructive" : "secondary"}>
                                  {period.max_students - period.enrolled_count} spots left
                                </Badge>
                                 </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div className="flex items-center gap-2">
                                     <Clock className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-sm">
                                    {formatTime(period.start_time)} - {formatTime(period.end_time)}
                                   </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <Users className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-sm">
                                       {period.enrolled_count}/{period.max_students} enrolled
                                  </span>
                                </div>

                                 {period.venue_name && (
                                  <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-muted-foreground" />
                                     <span className="text-sm">{period.venue_name}</span>
                                  </div>
                                )}
                               </div>

                              {period.venue_address && (
                                <p className="text-sm text-muted-foreground mb-4">{period.venue_address}</p>
                               )}
                            </CardContent>
                          </Card>
                        ))}
                       </div>
                    ) : (
                      <div className="text-center py-8">
                        <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                         <h3 className="text-lg font-semibold mb-2">No Available Schedules</h3>
                        <p className="text-muted-foreground">All periods are currently full or not yet scheduled.</p>
                      </div>
                    )}
                   </div>
                )}

                {selectedTab === 'instructor' && (
                  <div className="space-y-6">
                  <h3 className="text-xl font-semibold">Meet Your Instructor</h3>

                  {course.instructors && course.instructors.length > 0 ? (
                    course.instructors.map((instructor) => (
                      <Card key={instructor.id}>
                      <CardContent className="p-6">
                      <div className="flex items-start gap-6">
                      <Avatar className="h-20 w-20">
                      <AvatarImage
                      src={instructor.avatar || '/default-avatar.png'}
                      alt={instructor.full_name || 'Instructor'}
                      />
                      <AvatarFallback>
                      {instructor.full_name
                        ? instructor.full_name.split(' ').map((n) => n[0]).join('')
                        : 'I'}
                        </AvatarFallback>
                        </Avatar>

                        <div className="flex-1">
                        <h4 className="text-xl font-semibold mb-2">{instructor.full_name}</h4>
                        <p className="text-muted-foreground mb-4">
                        {instructor.bio || 'Experienced instructor passionate about technology education.'}
                        </p>

                        <div className="flex gap-4">
                        <Button variant="outline" size="sm">
                        <User className="h-4 w-4 mr-2" />
                        View Profile
                        </Button>
                        <Button variant="outline" size="sm">
                        <Award className="h-4 w-4 mr-2" />
                        Credentials
                        </Button>
                        </div>
                        </div>
                        </div>
                        </CardContent>
                        </Card>
                    ))
                  ) : (
                    <Card>
                    <CardContent className="p-6">
                    <div className="flex items-center justify-center text-muted-foreground">
                    No instructors available for this course.
                    </div>
                    </CardContent>
                    </Card>
                  )}
                  </div>
                )}


                {selectedTab === 'reviews' && (
                   <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-semibold">Student Reviews</h3>
                      <div className="flex items-center gap-2">
                         <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{course.average_rating}</span>
                        <span className="text-muted-foreground">({course.reviews.length} reviews)</span>
                      </div>
                     </div>

                    {course.reviews.length > 0 ? (
                      <div className="space-y-4">
                        {course.reviews.slice(0, 5).map((review, index) => (
                          <Card key={index}>
                           <CardContent className="p-4">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="flex">
                                   {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                       className={`h-4 w-4 ${
                                        i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                       }`}
                                    />
                                  ))}
                                 </div>
                                <span className="font-medium">{review.student_name}</span>
                                <span className="text-sm text-muted-foreground">
                                   {new Date(review.created_at).toLocaleDateString()}
                                </span>
                              </div>
                             <p className="text-muted-foreground">{review.comment}</p>
                            </CardContent>
                          </Card>
                        ))}
                       </div>
                    ) : (
                      <div className="text-center py-8">
                        <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                         <h3 className="text-lg font-semibold mb-2">No Reviews Yet</h3>
                        <p className="text-muted-foreground">Be the first to review this course!</p>
                      </div>
                    )}
                   </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Enroll Card */}
                 <Card className="sticky top-8">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Course Details</span>
                    <Badge variant={course.level === 'beginner' ? 'secondary' : course.level === 'intermediate' ? 'default' : 'destructive'}>
                      {course.level}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                 <CardContent className="space-y-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary mb-1">
                      {formatKES(course.price)}
                    </div>
                  </div>

                  <Button
                    className="w-full py-6 text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    onClick={onEnroll}
                       disabled={availablePeriods.length === 0}
                  >
                    {availablePeriods.length === 0 ? 'No Available Spots' : 'Enroll Now'}
                  </Button>

                  <Separator />

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                       <Clock className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <div className="font-medium">{course.duration} weeks</div>
                        <div className="text-sm text-muted-foreground">Course duration</div>
                       </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-muted-foreground" />
                      <div>
                         <div className="font-medium">{course.student_count} students</div>
                        <div className="text-sm text-muted-foreground">Already enrolled</div>
                      </div>
                    </div>

                       <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <div className="font-medium">
                           {new Date(course.start_date).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-muted-foreground">Starts</div>
                      </div>
                     </div>

                    <div className="flex items-center gap-3">
                      <GraduationCap className="h-5 w-5 text-muted-foreground" />
                      <div>
                         <div className="font-medium">Certificate</div>
                        <div className="text-sm text-muted-foreground">Upon completion</div>
                      </div>
                    </div>

                    {course.average_rating > 0 && (
                       <div className="flex items-center gap-3">
                        <Star className="h-5 w-5 text-yellow-400" />
                        <div>
                           <div className="font-medium">{course.average_rating}/5</div>
                          <div className="text-sm text-muted-foreground">{course.reviews.length} reviews</div>
                        </div>
                      </div>
                    )}
                                 </div>
                </CardContent>
              </Card>

              {/* Additional Info */}
              <Card>
                <CardHeader>
                   <CardTitle>What&apos;s Included</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                       'Lifetime access to materials',
                      'Interactive assignments',
                      'Community forum access',
                      'Certificate of completion',
                      'Career guidance sessions',
                      '24/7 technical support'
                    ].map((item, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                 </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
