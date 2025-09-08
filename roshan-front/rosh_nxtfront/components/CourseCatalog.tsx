'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Slider } from './ui/slider'
import { Search, Star, Users, Clock, BookOpen, Filter, SortAsc } from 'lucide-react'
import { toast } from 'sonner'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible'
import { apiService } from '@/lib/api'
import { formatKES } from '@/lib/utils'

interface Course {
  id: string
  title: string
  description: string
  instructor_name: string
  duration: string
  student_count: number
  price: number
  image: string
  start_date: string
  end_date: string
  schedule: string
}



interface CourseCatalogProps {
  onCourseSelect: (course: Course) => void
  onEnroll: (courseId: string) => void
}

export function CourseCatalog({ onCourseSelect, onEnroll }: CourseCatalogProps) {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(false)

  // Filter states
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSort, setSelectedSort] = useState('-created_at')
  const [priceRange, setPriceRange] = useState([0, 1000])

  // Debounced search
  const [searchDebounceTimer, setSearchDebounceTimer] = useState<NodeJS.Timeout>()

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [coursesResponse, categoriesResponse] = await Promise.all([
          apiService.getCourses(),
          apiService.getCategories()
        ])

        if (coursesResponse.error) {
          throw new Error(coursesResponse.error)
        }
        if (categoriesResponse.error) {
          throw new Error(categoriesResponse.error)
        }

        setCourses(coursesResponse.data || [])
      } catch (error) {
        toast.error('Failed to load courses')
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchInitialData()
  }, [])

  const fetchFilteredCourses = useCallback(async () => {
    try {
      setLoading(true)
      const filters: any = {
        ordering: selectedSort
      }

      if (searchTerm) filters.search = searchTerm
      if (priceRange[0] > 0) filters.min_price = priceRange[0]
      if (priceRange[1] < 1000) filters.max_price = priceRange[1]

      const response = await apiService.getCourses(filters)

      if (response.error) {
        throw new Error(response.error)
      }

      setCourses(response.data || [])
    } catch (error) {
      toast.error('Failed to filter courses')
      console.error('Error filtering courses:', error)
    } finally {
      setLoading(false)
    }
  }, [searchTerm, selectedSort, priceRange])

  // Debounced search effect
  useEffect(() => {
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer)
    }

    const timer = setTimeout(() => {
      fetchFilteredCourses()
    }, 300)

    setSearchDebounceTimer(timer)

    return () => clearTimeout(timer)
  }, [searchTerm])

  // Immediate filter effect for non-search filters
  useEffect(() => {
    fetchFilteredCourses()
  }, [selectedSort, priceRange])

  const resetFilters = () => {
    setSearchTerm('')
    setSelectedSort('-created_at')
    setPriceRange([0, 1000])
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
    }).format(price)
  }

  const sortingOptions = [
    { value: '-created_at', label: 'Newest First' },
    { value: 'created_at', label: 'Oldest First' },
    { value: 'price', label: 'Price: Low to High' },
    { value: '-price', label: 'Price: High to Low' },
    { value: '-student_count', label: 'Most Popular' },
    { value: 'title', label: 'Alphabetical' }
  ]

  if (loading && courses.length === 0) {
    return (
      <div className="space-y-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading courses...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">Course Catalog</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover your next learning adventure from our comprehensive collection of professional courses
          </p>
        </div>
      </div>

      {/* Search and Quick Filters */}
      <div className="bg-card border rounded-lg p-6 space-y-4">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search courses, instructors, topics..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="md:col-span-2 flex gap-2">
            <Button
              variant="outline"
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="flex-1"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        {/* Advanced Filters */}
        <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen}>
          <CollapsibleContent className="space-y-4 pt-4 border-t">
            <div className="grid gap-6 md:grid-cols-3">
              {/* Sort */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Sort by</label>
                <Select value={selectedSort} onValueChange={setSelectedSort}>
                  <SelectTrigger>
                    <SortAsc className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortingOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Price Range */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Price Range: {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                </label>
                <Slider
                  value={priceRange}
                  onValueChange={setPriceRange}
                  max={1000}
                  min={0}
                  step={10}
                  className="w-full"
                />
              </div>

            </div>

            <div className="flex justify-between items-center pt-4">
              <Button variant="outline" onClick={resetFilters}>
                Reset Filters
              </Button>
              <span className="text-sm text-muted-foreground">
                {courses.length} course{courses.length !== 1 ? 's' : ''} found
              </span>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Results */}
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Updating results...</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold">No courses found</h3>
          <p className="text-muted-foreground">Try adjusting your search criteria</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video relative overflow-hidden">
                <img
                  src={course.image_upload}
                  alt={course.title}
                  width={400}
                  height={250}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>

              <CardHeader className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle
                    className="text-lg leading-tight hover:text-primary cursor-pointer transition-colors"
                    onClick={() => onCourseSelect(course)}
                  >
                    {course.title}
                  </CardTitle>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{course.student_count || 0}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{course.duration}</span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {course.description}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">by {course.instructor_name}</span>
                </div>
              </CardContent>

              <CardFooter className="flex items-center justify-between">
                <span className="text-2xl font-bold">{formatKES(course.price)}</span>
                <Button onClick={() => onEnroll(course.id)}>
                  Enroll Now
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
