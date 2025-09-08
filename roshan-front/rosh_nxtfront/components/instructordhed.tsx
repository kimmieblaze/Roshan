import { useState } from 'react'
import { Button } from './ui/button'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Badge } from './ui/badge'
import Image from "next/image"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from './ui/dropdown-menu'
import {
  Bell,
  Settings,
  User,
  LogOut,
  BookOpen,
  Users,
  MessageSquare,
  Calendar,
  BarChart3,
  Plus,
  Menu,
  X
} from 'lucide-react'
import { useAuth } from './providers/AuthProvider'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface InstructorHeaderProps {
  currentView: string
  onViewChange: (view: string) => void
  unreadMessages?: number
  pendingApprovals?: number
}

export function InstructorHeader({
  currentView,
  onViewChange,
  unreadMessages = 0,
  pendingApprovals = 0
}: InstructorHeaderProps) {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: BarChart3,
      path: '/instructor/dashboard'
    },
    {
      id: 'courses',
      label: 'My Courses',
      icon: BookOpen,
      path: '/instructor/courses'
    },
    {
      id: 'students',
      label: 'Students',
      icon: Users,
      path: '/instructor/students'
    },
    {
      id: 'messages',
      label: 'Messages',
      icon: MessageSquare,
      path: '/instructor/messages',
      badge: unreadMessages > 0 ? unreadMessages : undefined
    },
    {
      id: 'schedule',
      label: 'Schedule',
      icon: Calendar,
      path: '/instructor/schedule'
    }
  ]

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  const handleNavigation = (item: typeof navigationItems[0]) => {
    onViewChange(item.id)
    setMobileMenuOpen(false)
    if (item.path) {
      router.push(item.path)
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/instructor/dashboard" className="flex items-center space-x-2 group">
            <Image src="/logo.jpg" alt="Roshan Logo" className="h-8 w-8 rounded" />
            <div className="flex flex-col">
              <span className="text-lg font-bold transition-colors group-hover:text-primary">
                Roshan
              </span>
              <span className="text-xs text-muted-foreground">Instructor Portal</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navigationItems.map((item) => {
              const Icon = item.icon
              const isActive = currentView === item.id

              return (
                <Button
                  key={item.id}
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handleNavigation(item)}
                  className="relative"
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {item.label}
                  {item.badge && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs"
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </Badge>
                  )}
                </Button>
              )
            })}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {/* Quick Actions */}
            <div className="hidden md:flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-2" />
                New Period
              </Button>

              {/* Notifications */}
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-4 w-4" />
                {(unreadMessages > 0 || pendingApprovals > 0) && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs"
                  >
                    {unreadMessages + pendingApprovals > 99 ? '99+' : unreadMessages + pendingApprovals}
                  </Badge>
                )}
              </Button>
            </div>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.avatar} alt={user?.full_name} />
                    <AvatarFallback>
                      {user?.first_name?.[0]}{user?.last_name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user?.full_name}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user?.email}
                    </p>
                    <Badge variant="secondary" className="w-fit text-xs mt-1">
                      Instructor
                    </Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={() => router.push('/instructor/profile')}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>

                <DropdownMenuItem onClick={() => router.push('/instructor/settings')}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-red-600 focus:text-red-600"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navigationItems.map((item) => {
                const Icon = item.icon
                const isActive = currentView === item.id

                return (
                  <Button
                    key={item.id}
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handleNavigation(item)}
                    className="w-full justify-start relative"
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {item.label}
                    {item.badge && (
                      <Badge
                        variant="destructive"
                        className="ml-auto h-5 w-5 p-0 text-xs"
                      >
                        {item.badge > 99 ? '99+' : item.badge}
                      </Badge>
                    )}
                  </Button>
                )
              })}

              <div className="pt-3 border-t space-y-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    router.push('/instructor/profile')
                  }}
                  className="w-full justify-start"
                >
                  <User className="h-4 w-4 mr-2" />
                  Profile
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    router.push('/instructor/settings')
                  }}
                  className="w-full justify-start"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="w-full justify-start text-red-600 hover:text-red-600"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Log out
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Current Page Indicator */}
      <div className="border-b bg-muted/30">
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {navigationItems.find(item => item.id === currentView) && (
                <>
                  {(() => {
                    const currentItem = navigationItems.find(item => item.id === currentView)!
                    const Icon = currentItem.icon
                    return <Icon className="h-4 w-4 text-muted-foreground" />
                  })()}
                  <span className="text-sm font-medium">
                    {navigationItems.find(item => item.id === currentView)?.label}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <span>Welcome back, {user?.first_name}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
