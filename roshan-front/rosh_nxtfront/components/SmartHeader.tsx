import { useAuth } from './providers/AuthProvider'
import { Header } from './Header'
import { InstructorHeader } from './instructordhed'
import { PublicHeader } from './PublicHeader'
import { useRouter } from 'next/navigation'

interface Course {
  id: string
  title: string
}

interface SmartHeaderProps {
  currentView?: string
  onViewChange?: (view: string) => void
  onCourseSelect?: (course: Course) => void
  unreadMessages?: number
  pendingApprovals?: number
}


export function SmartHeader({
  currentView = '',
  onViewChange = () => {},
  onCourseSelect,
  unreadMessages = 0,
  pendingApprovals = 0
}: SmartHeaderProps) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  const handleLoginClick = () => {
    router.push('/login')
  }

  // Show nothing while loading authentication status
  if (isLoading) {
    return (
      <div className="h-16 bg-background border-b flex items-center justify-center">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>
    )
  }

  // User is not authenticated - show PublicHeader
  if (!user) {
    return (
      <PublicHeader
        onLoginClick={handleLoginClick}
        onCourseSelect={onCourseSelect}
      />
    )
  }

  // User is authenticated and is an instructor - show InstructorHeader
  if (user.is_instructor && user.can_instruct) {
    return (
      <InstructorHeader
        currentView={currentView}
        onViewChange={onViewChange}
        unreadMessages={unreadMessages}
        pendingApprovals={pendingApprovals}
      />
    )
  }

  // User is authenticated but is a student - show regular Header
  return (
    <Header
      currentView={currentView}
      onViewChange={onViewChange}
    />
  )
}
