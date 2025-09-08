const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'

interface ApiResponse<T> {
  data?: T
  error?: string
}

// Security function to validate resource access
function validateResourceAccess(resourceId: string) {
  // Basic validation to prevent obvious injection attempts
  if (!resourceId || typeof resourceId !== 'string') {
    throw new Error('Invalid resource ID')
  }

  // Check for suspicious patterns
  const suspiciousPatterns = ['//', '..', '<script', 'javascript:', 'data:']
  if (suspiciousPatterns.some(pattern => resourceId.toLowerCase().includes(pattern))) {
    throw new Error('Invalid resource ID format')
  }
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

  // Enhanced authentication with instructor detection
  async login(email: string, password: string): Promise<ApiResponse<{ user: any; tokens: { access: string; refresh: string } }>> {
    const response = await this.request('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })

    if (response.data) {
      this.setTokens(response.data.tokens.access, response.data.tokens.refresh)

      // Log activity for successful login
      try {
        await this.logActivity('login', {
          user_type: response.data.user.is_instructor ? 'instructor' : 'student',
          login_time: new Date().toISOString()
        })
      } catch (error) {
        // Don't fail login if activity logging fails
        console.warn('Failed to log login activity:', error)
      }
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
    const response = await this.request('/auth/register/', {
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

    // Log logout activity before clearing tokens
    try {
      await this.logActivity('logout', { logout_time: new Date().toISOString() })
    } catch (error) {
      console.warn('Failed to log logout activity:', error)
    }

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

  async updateProfile(profileData: any): Promise<ApiResponse<any>> {
    return this.request('/auth/profile/update/', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    })
  }

  // Instructor invites
  async inviteInstructor(email: string): Promise<ApiResponse<{ message: string }>> {
    return this.request('/auth/instructors/invite/', {
      method: 'POST',
      body: JSON.stringify({ email })
    })
  }

  async acceptInstructorInvite(token: string, data: {
    first_name: string
    last_name: string
    username: string
    password: string
  }): Promise<ApiResponse<{ message: string }>> {
    return this.request(`/auth/instructors/accept-invite/${encodeURIComponent(token)}/`, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async verifyInstructorInvite(token: string): Promise<ApiResponse<any>> {
    return this.request(`/auth/instructors/verify-invite/${encodeURIComponent(token)}/`)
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
    validateResourceAccess(id)
    return this.request(`/courses/${encodeURIComponent(id)}/`)
  }

  async getCategories(): Promise<ApiResponse<any[]>> {
    return this.request('/courses/categories/')
  }

  async enrollInCourse(courseId: string, periodId: string): Promise<ApiResponse<any>> {
    validateResourceAccess(courseId)
    validateResourceAccess(periodId)
    return this.request(`/courses/${encodeURIComponent(courseId)}/enroll/`, {
      method: 'POST',
      body: JSON.stringify({ period_id: periodId })
    })
  }

  // Instructor-specific methods
  async getInstructorDashboard(): Promise<ApiResponse<any>> {
    return this.request('/courses/instructor/dashboard/')
  }

  async createPeriod(courseId: string, periodData: any): Promise<ApiResponse<any>> {
    validateResourceAccess(courseId)
    return this.request(`/courses/${encodeURIComponent(courseId)}/periods/create/`, {
      method: 'POST',
      body: JSON.stringify(periodData)
    })
  }

  async sendInstructorMessage(messageData: any): Promise<ApiResponse<any>> {
    return this.request('/courses/instructor/messages/send/', {
      method: 'POST',
      body: JSON.stringify(messageData)
    })
  }

  async getInstructorMessages(): Promise<ApiResponse<any[]>> {
    return this.request('/courses/instructor/messages/')
  }

  async awardCertificate(enrollmentId: string, certificateData: any): Promise<ApiResponse<any>> {
    validateResourceAccess(enrollmentId)
    return this.request(`/courses/enrollment/${encodeURIComponent(enrollmentId)}/certificate/`, {
      method: 'POST',
      body: JSON.stringify(certificateData)
    })
  }

  // Student-specific methods
  async getMyEnrollments(): Promise<ApiResponse<any[]>> {
    return this.request('/enrollments/enrollments/')
  }

  async getEnrollmentSchedule(): Promise<ApiResponse<any[]>> {
    return this.request('/enrollments/enrollments/schedule/')
  }

  async getStudentMessages(): Promise<ApiResponse<any[]>> {
    return this.request('/courses/student/messages/')
  }

  async getMyCertificates(): Promise<ApiResponse<any[]>> {
    return this.request('/enrollments/my-certificates/')
  }

  async getMyAchievements(): Promise<ApiResponse<any[]>> {
    return this.request('/enrollments/my-achievements/')
  }

  async downloadMyCertificate(certificateId: string): Promise<ApiResponse<Blob>> {
    validateResourceAccess(certificateId)
    try {
      const response = await fetch(`${API_BASE_URL}/enrollments/certificate/${encodeURIComponent(certificateId)}/download/`, {
        headers: this.getAuthHeaders(),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const blob = await response.blob()
      return { data: blob }
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Download failed' }
    }
  }

  // Instructor profiles
  async getAllInstructors(): Promise<ApiResponse<any[]>> {
    return this.request('/auth/instructors/')
  }

  async getInstructorProfile(instructorId: string): Promise<ApiResponse<any>> {
    validateResourceAccess(instructorId)
    return this.request(`/auth/instructor/${encodeURIComponent(instructorId)}/`)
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

  // Generic GET/POST methods for additional endpoints
  async get(endpoint: string): Promise<ApiResponse<any>> {
    return this.request(endpoint)
  }

  async post(endpoint: string, data: any): Promise<ApiResponse<any>> {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async put(endpoint: string, data: any): Promise<ApiResponse<any>> {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  async delete(endpoint: string): Promise<ApiResponse<any>> {
    return this.request(endpoint, {
      method: 'DELETE'
    })
  }

  // Helper method to check if user is authenticated
  isAuthenticated(): boolean {
    return !!(this.token || (typeof window !== 'undefined' && localStorage.getItem('authToken')))
  }

  // Helper method to get current user from token (if you implement JWT decoding)
  getCurrentUser(): any {
    if (typeof window === 'undefined') return null

    try {
      const token = localStorage.getItem('authToken')
      if (!token) return null

      // Decode JWT token to get user info (you'd need to implement this)
      // For now, return null and rely on getProfile() calls
      return null
    } catch (error) {
      return null
    }
  }
}

export const apiService = new ApiService()
