const API_BASE_URL = 'https://roshan-sodl.onrender.com'

interface ApiResponse<T> {
  data?: T
  error?: string
}

interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  full_name: string
  avatar?: string
  bio?: string
  is_instructor: boolean
  can_instruct?: boolean
}

interface Tokens {
  access: string
  refresh: string
}

interface LoginResponse {
  user: User
  tokens: Tokens
}

interface RegisterData {
  username: string
  email: string
  first_name: string
  last_name: string
  password: string
  password_confirm: string
}

interface Course {
  id: string
  title: string
  description: string
  [key: string]: unknown
}

interface Enrollment {
  id: string
  course: Course
  [key: string]: unknown
}

interface Category {
  id: string
  name: string
}





// Security function
function validateResourceAccess(resourceId: string) {
  if (!resourceId || typeof resourceId !== 'string') {
    throw new Error('Invalid resource ID')
  }
  const suspiciousPatterns = ['//', '..', '<script', 'javascript:', 'data:']
  if (suspiciousPatterns.some(pattern => resourceId.toLowerCase().includes(pattern))) {
    throw new Error('Invalid resource ID format')
  }
}

class ApiService {
  private token: string | null = null

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('authToken')
    }
  }

  private getAuthHeaders() {
    const token = this.token || (typeof window !== 'undefined' ? localStorage.getItem('authToken') : null)
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: this.getAuthHeaders(),
        ...options
      })

      if (!response.ok) {
        if (response.status === 401) {
          this.clearToken()
          throw new Error('Authentication required')
        }

        try {
          const errorData = await response.json() as Record<string, unknown>
          const errorMessages: string[] = []

          for (const [field, messages] of Object.entries(errorData)) {
            if (Array.isArray(messages)) {
              errorMessages.push(`${field}: ${messages.join(', ')}`)
            } else if (typeof messages === 'string') {
              errorMessages.push(`${field}: ${messages}`)
            }
          }

          return { error: errorMessages.length > 0 ? errorMessages.join('; ') : (errorData.detail as string) || `HTTP ${response.status}` }
        } catch {
          return { error: `HTTP ${response.status}: ${response.statusText}` }
        }
      }

      const data = await response.json()
      return { data }
    } catch (error) {
      if (error instanceof Error) {
        return { error: error.message }
      }
      return { error: 'Network error occurred' }
    }
  }

  // ✅ Token methods
  public clearToken() {
    this.token = null
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken')
      localStorage.removeItem('refreshToken')
    }
  }

  public setTokens(accessToken: string, refreshToken: string) {
    this.token = accessToken
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)
    }
  }

  // ✅ Auth
  async login(email: string, password: string): Promise<ApiResponse<LoginResponse>> {
    const response = await this.request<LoginResponse>('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })

    if (response.data) {
      this.setTokens(response.data.tokens.access, response.data.tokens.refresh)
      await this.logActivity('login', {
        user_type: response.data.user.is_instructor ? 'instructor' : 'student',
        login_time: new Date().toISOString()
      })
    }

    return response
  }

  async register(userData: RegisterData): Promise<ApiResponse<LoginResponse>> {
    const response = await this.request<LoginResponse>('/api/auth/register/', {
      method: 'POST',
      body: JSON.stringify(userData)
    })

    if (response.data) {
      this.setTokens(response.data.tokens.access, response.data.tokens.refresh)
    }

    return response
  }

  async logout(): Promise<ApiResponse<void>> {
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null

    try {
      await this.logActivity('logout', { logout_time: new Date().toISOString() })
    } catch {
      // ignore
    }

    const response = await this.request<void>('/api/auth/logout/', {
      method: 'POST',
      body: JSON.stringify({ refresh: refreshToken })
    })

    this.clearToken()
    return response
  }

  async getProfile(): Promise<ApiResponse<User>> {
    return this.request<User>('/api/auth/profile/')
  }

  async updateProfile(profileData: Partial<User>): Promise<ApiResponse<User>> {
    return this.request<User>('/api/auth/profile/update/', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    })
  }

  // ✅ Courses
  async getCourses(filters?: Record<string, string>): Promise<ApiResponse<Course[]>> {
    const params = new URLSearchParams(filters)
    const endpoint = params.toString() ? `/api/courses/?${params.toString()}` : '/api/courses/'
    return this.request<Course[]>(endpoint)
  }

  async getCourse(id: string): Promise<ApiResponse<Course>> {
    validateResourceAccess(id)
    return this.request<Course>(`/api/courses/${encodeURIComponent(id)}/`)
  }

  async getCategories(): Promise<ApiResponse<Category[]>> {
    return this.request<Category[]>('/api/courses/categories/')
  }

  async enrollInCourse(courseId: string, periodId: string | number): Promise<ApiResponse<Enrollment>> {
      validateResourceAccess(courseId)
      validateResourceAccess(periodId.toString())
      
      return this.request<Enrollment>(`/api/courses/${encodeURIComponent(courseId)}/enroll/`, {
          method: 'POST',
          body: JSON.stringify({ period_id: Number(periodId) }) // convert to number
      })
  }

  // ✅ Instructors
  async getInstructors(): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('/api/instructors/')
  }

  async getInstructorProfile(): Promise<ApiResponse<any>> {
    return this.request<any>('/api/instructors/me/')
  }

  // ✅ Messages
  async sendMessage(data: { subject: string; message: string; priority: string }): Promise<ApiResponse<void>> {
    return this.request<void>('/api/messages/', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  // ✅ Certificates
  async awardCertificate(enrollmentId: string, certificateText: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/api/enrollments/${encodeURIComponent(enrollmentId)}/award_certificate/`, {
      method: 'POST',
      body: JSON.stringify({ certificate_text: certificateText })
    })
  }

  // ✅ Activity logging
  async logActivity(action: string, details?: Record<string, unknown>): Promise<ApiResponse<void>> {
    return this.request('/api/monitoring/activity/', {
      method: 'POST',
      body: JSON.stringify({
        action,
        details: details || {},
        timestamp: new Date().toISOString()
      })
    })
  }

  // ✅ Generic GET/POST/PUT/DELETE
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint)
  }

  async post<T>(endpoint: string, data: Record<string, unknown>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async put<T>(endpoint: string, data: Record<string, unknown>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }

  isAuthenticated(): boolean {
    return !!(this.token || (typeof window !== 'undefined' && localStorage.getItem('authToken')))
  }
}

export const apiService = new ApiService()
