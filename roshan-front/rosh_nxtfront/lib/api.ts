const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'

interface ApiResponse<T> {
  data?: T
  error?: string
}

class ApiService {
  private token: string | null = null

  constructor() {
    // Initialize token from localStorage on client side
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
          // Token expired, clear it
          this.clearToken()
          throw new Error('Authentication required')
        }

        // Try to parse error response
        try {
          const errorData = await response.json()

          // Handle Django validation errors
          if (typeof errorData === 'object' && errorData !== null) {
            if (errorData.error) {
              return { error: errorData.error }
            }

            // Handle field-specific errors
            const errorMessages = []
            for (const [field, messages] of Object.entries(errorData)) {
              if (Array.isArray(messages)) {
                errorMessages.push(`${field}: ${messages.join(', ')}`)
              } else if (typeof messages === 'string') {
                errorMessages.push(`${field}: ${messages}`)
              }
            }

            if (errorMessages.length > 0) {
              return { error: errorMessages.join('; ') }
            }
          }

          return { error: errorData.detail || JSON.stringify(errorData) || `HTTP ${response.status}` }
        } catch (parseError) {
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

  // Token management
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

  // Authentication
  async login(email: string, password: string): Promise<ApiResponse<{ user: any; tokens: { access: string; refresh: string } }>> {
    const response = await this.request('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })

    if (response.data) {
      this.setTokens(response.data.tokens.access, response.data.tokens.refresh)
    }

    return response
  }

  async register(userData: {
    username: string
    email: string
    first_name: string
    last_name: string
    password: string
    password_confirm: string
  }): Promise<ApiResponse<{ user: any; tokens: { access: string; refresh: string } }>> {
    console.log('Sending registration data:', userData) // Debug log

    const response = await this.request('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(userData)
    })

    console.log('Registration response:', response) // Debug log

    if (response.data) {
      this.setTokens(response.data.tokens.access, response.data.tokens.refresh)
    }

    return response
  }

  async logout(): Promise<ApiResponse<void>> {
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null
    const response = await this.request('/auth/logout/', {
      method: 'POST',
      body: JSON.stringify({ refresh: refreshToken })
    })

    this.clearToken()
    return response
  }

  async getProfile(): Promise<ApiResponse<any>> {
    return this.request('/auth/profile/')
  }

  // Courses
  async getCourses(filters?: any): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams()
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value))
        }
      })
    }

    const queryString = params.toString()
    const endpoint = queryString ? `/courses/?${queryString}` : '/courses/'
    return this.request(endpoint)
  }

  async getCourse(id: string): Promise<ApiResponse<any>> {
    return this.request(`/courses/${id}/`)
  }

  async getCategories(): Promise<ApiResponse<any[]>> {
    return this.request('/courses/categories/')
  }

  async getMyCourses(): Promise<ApiResponse<any[]>> {
    return this.request('/courses/my-courses/')
  }

  async enrollInCourse(courseId: string, periodId: string): Promise<ApiResponse<any>> {
    return this.request(`/courses/${courseId}/enroll/`, {
      method: 'POST',
      body: JSON.stringify({ period_id: periodId })
    })
  }

  // Enrollments
  async getMyEnrollments(): Promise<ApiResponse<any[]>> {
    return this.request('/enrollments/enrollments/')
  }

  async getEnrollmentSchedule(): Promise<ApiResponse<any[]>> {
    return this.request('/enrollments/enrollments/schedule/')
  }

  // Analytics/Activity logging
  async logActivity(action: string, details?: any): Promise<ApiResponse<void>> {
    return this.request('/monitoring/activity/', {
      method: 'POST',
      body: JSON.stringify({
        action,
        details: details || {},
        timestamp: new Date().toISOString()
      })
    })
  }
}

export const apiService = new ApiService()
