import { useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu'
import { Badge } from './ui/badge'
import { Search, Bell, BookOpen, Calendar, User, LogOut, Settings } from 'lucide-react'
import { useAuth } from './providers/AuthProvider'
import { useRouter } from 'next/navigation'
import Image from "next/image"

interface HeaderProps {
  currentView: string
  onViewChange: (view: string) => void
}

export function Header({ currentView }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const { user, logout } = useAuth()
  const router = useRouter()

  const handleNavigation = (path: string) => {
    router.push(path)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="flex items-center space-x-4">
          {/* Logo and Site Name */}
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => handleNavigation('/dashboard')}>
            <Image
              src="/logo.jpg"
              alt="Roshan Logo"
              width={32}
              height={32}
              className="h-8 w-8 rounded"
            />
            <h1 className="text-xl font-semibold">
              Roshan Data Training Institute
            </h1>
          </div>

          <nav className="hidden md:flex items-center space-x-4">
            <Button
              variant={currentView === 'dashboard' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handleNavigation('/dashboard')}
            >
              Dashboard
            </Button>
            <Button
              variant={currentView === 'courses' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handleNavigation('/courses')}
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Courses
            </Button>
            <Button
              variant={currentView === 'schedule' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handleNavigation('/schedule')}
            >
              <Calendar className="h-4 w-4 mr-2" />
              Schedule
            </Button>
          </nav>
        </div>

        <div className="flex-1 max-w-sm mx-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              onKeyPress={(e) => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  router.push(`/courses?search=${encodeURIComponent(searchQuery.trim())}`)
                }
              }}
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-4 w-4" />
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
              3
            </Badge>
          </Button>

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.avatar} alt={user.full_name} />
                    <AvatarFallback>
                      {user.first_name?.[0]}{user.last_name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium">{user.full_name}</p>
                    <p className="w-[200px] truncate text-sm text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push('/profile')}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push('/settings')}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  )
}
