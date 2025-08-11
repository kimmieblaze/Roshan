import { apiService } from './api'

export interface Course {
  id: string
  title: string
  description: string
  instructor_name: string
  duration: string
  student_count: number
  average_rating: number
  price: number
  category_name: string
  level: string
  image: string
  start_date: string
  end_date: string
  schedule: string
  prerequisites_list?: string[]
}

export interface CourseDetail extends Course {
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

export interface Category {
  id: number
  name: string
  description?: string
}

export interface CourseFilters {
  search?: string
  category?: string
  level?: string
  min_price?: number
  max_price?: number
  min_rating?: number
  ordering?: string
}

// Enhanced API functions for fetching data with comprehensive filtering
export async function getCourses(filters?: CourseFilters): Promise<Course[]> {
  const params = new URLSearchParams()
  
  if (filters?.search) {
    params.append('search', filters.search)
  }
  
  if (filters?.category && filters.category !== 'all') {
    params.append('category', filters.category)
  }
  
  if (filters?.level && filters.level !== 'all') {
    params.append('level', filters.level)
  }
  
  if (filters?.min_price !== undefined) {
    params.append('min_price', filters.min_price.toString())
  }
  
  if (filters?.max_price !== undefined) {
    params.append('max_price', filters.max_price.toString())
  }
  
  if (filters?.min_rating !== undefined) {
    params.append('min_rating', filters.min_rating.toString())
  }
  
  if (filters?.ordering) {
    params.append('ordering', filters.ordering)
  }
  
  const response = await apiService.getCourses(filters)
  if (response.error) {
    throw new Error(response.error)
  }
  return response.data?.results || response.data || []
}

export async function getCourse(id: string): Promise<CourseDetail | null> {
  const response = await apiService.getCourse(id)
  if (response.error) {
    throw new Error(response.error)
  }
  return response.data || null
}

export async function getMyCourses(): Promise<Course[]> {
  const response = await apiService.getMyCourses()
  if (response.error) {
    throw new Error(response.error)
  }
  return response.data || []
}

export async function enrollInCourse(courseId: string, periodId: string): Promise<void> {
  const response = await apiService.enrollInCourse(courseId, periodId)
  if (response.error) {
    throw new Error(response.error)
  }
}

export async function getCategories(): Promise<Category[]> {
  const response = await apiService.getCategories()
  if (response.error) {
    throw new Error(response.error)
  }
  return response.data || []
}

// Popular courses (highest rated with minimum students)
export async function getPopularCourses(limit = 6): Promise<Course[]> {
  const response = await getCourses({
    ordering: '-average_rating,-student_count',
    min_rating: 4.0
  })
  return response.slice(0, limit)
}

// Featured courses (newest with good ratings)
export async function getFeaturedCourses(limit = 3): Promise<Course[]> {
  const response = await getCourses({
    ordering: '-created_at',
    min_rating: 4.5
  })
  return response.slice(0, limit)
}

// Search suggestions based on popular terms
export async function getSearchSuggestions(query: string): Promise<string[]> {
  if (!query || query.length < 2) return []
  
  // This could be enhanced with a dedicated search suggestions API
  const courses = await getCourses({ search: query })
  const suggestions = new Set<string>()
  
  courses.forEach(course => {
    const words = course.title.toLowerCase().split(' ')
    words.forEach(word => {
      if (word.includes(query.toLowerCase()) && word.length > 2) {
        suggestions.add(word)
      }
    })
    
    if (course.category_name.toLowerCase().includes(query.toLowerCase())) {
      suggestions.add(course.category_name)
    }
  })
  
  return Array.from(suggestions).slice(0, 5)
}

// Price range helper
export function getPriceRanges() {
  return [
    { label: 'Free', min: 0, max: 0 },
    { label: 'Under $100', min: 0, max: 100 },
    { label: '$100 - $300', min: 100, max: 300 },
    { label: '$300 - $500', min: 300, max: 500 },
    { label: 'Over $500', min: 500, max: undefined }
  ]
}

// Level options
export function getLevelOptions() {
  return [
    { value: 'all', label: 'All Levels' },
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' }
  ]
}

// Sorting options
export function getSortingOptions() {
  return [
    { value: '-created_at', label: 'Newest First' },
    { value: 'created_at', label: 'Oldest First' },
    { value: '-average_rating', label: 'Highest Rated' },
    { value: 'average_rating', label: 'Lowest Rated' },
    { value: 'price', label: 'Price: Low to High' },
    { value: '-price', label: 'Price: High to Low' },
    { value: '-student_count', label: 'Most Popular' },
    { value: 'title', label: 'Alphabetical' }
  ]
}