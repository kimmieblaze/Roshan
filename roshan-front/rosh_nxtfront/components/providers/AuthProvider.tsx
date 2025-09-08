// roshan-front/.../components/providers/AuthProvider.tsx
'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { apiService } from '@/lib/api'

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

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  isLoading: boolean
  is_instructor: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  // Derive isInstructor from the user state
  const isInstructor = user?.is_instructor ?? false

  useEffect(() => {
    checkAuthStatus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const checkAuthStatus = async () => {
    setIsLoading(true)
    try {
      const response = await apiService.getProfile()
      if (response && response.data) {
        setUser(response.data)
      } else {
        setUser(null)
      }
    } catch (error) {
      apiService.clearToken()
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const response = await apiService.login(email, password)

      if (response.error) {
        throw new Error(response.error)
      }

      if (response.data) {
        const loggedInUser = response.data.user
        setUser(loggedInUser)
        toast.success('Welcome back! You have successfully logged in.')

        // Check the user's role and redirect accordingly
        if (loggedInUser.is_instructor) {
          router.push('/instructor/dashboard')
        } else {
          router.push('/dashboard')
        }
      } else {
        throw new Error('Invalid server response')
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Login failed. Please try again.')
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (name: string, email: string, password: string) => {
    setIsLoading(true)
    try {
      const username = email.split('@')[0]
      const [first_name, ...rest] = name.split(' ')
      const last_name = rest.join(' ')

      const response = await apiService.register({
        username,
        email,
        first_name,
        last_name,
        password,
        password_confirm: password
      })

      if (response.error) {
        throw new Error(response.error)
      }

      if (response.data) {
        const registeredUser = response.data.user
        setUser(registeredUser)
        toast.success('Account created successfully! Welcome to Roshan.')

        // Check the user's role on registration and redirect
        if (registeredUser.is_instructor) {
          router.push('/instructor/dashboard')
        } else {
          router.push('/dashboard')
        }
      } else {
        throw new Error('Invalid server response')
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Registration failed. Please try again.')
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      await apiService.logout()
    } catch (e) {
      // ignore
    } finally {
      setUser(null)
      apiService.clearToken()
      toast.success('You have been logged out successfully.')
      router.push('/')
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading, is_instructor: isInstructor }}>
      {children}
    </AuthContext.Provider>
  )
}
