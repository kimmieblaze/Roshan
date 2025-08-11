'use client'

import { Button } from './ui/button'
import { BookOpen, Menu, X } from 'lucide-react'
import { useState } from 'react'

interface PublicHeaderProps {
  onLoginClick: () => void
}

export function PublicHeader({ onLoginClick }: PublicHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
    setMobileMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2">
          <img
          src="/logo.jpg"
          alt="Roshan Logo"
          className="h-8 w-8 rounded"
          />
            <span className="text-xl font-bold">Roshan Data Training Institute</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <button 
              onClick={() => scrollToSection('courses')}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Courses
            </button>
            <button 
              onClick={() => scrollToSection('about')}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              About
            </button>
            <a href="#" className="text-sm font-medium transition-colors hover:text-primary">
              Instructors
            </a>
            <a href="#" className="text-sm font-medium transition-colors hover:text-primary">
              Contact
            </a>
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <Button variant="ghost" onClick={onLoginClick}>
              Sign In
            </Button>
            <Button onClick={onLoginClick}>
              Get Started
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 border-t">
              <button 
                onClick={() => scrollToSection('courses')}
                className="block w-full text-left px-3 py-2 text-sm font-medium transition-colors hover:text-primary hover:bg-accent rounded-md"
              >
                Courses
              </button>
              <button 
                onClick={() => scrollToSection('about')}
                className="block w-full text-left px-3 py-2 text-sm font-medium transition-colors hover:text-primary hover:bg-accent rounded-md"
              >
                About
              </button>
              <a 
                href="#" 
                className="block px-3 py-2 text-sm font-medium transition-colors hover:text-primary hover:bg-accent rounded-md"
              >
                Instructors
              </a>
              <a 
                href="#" 
                className="block px-3 py-2 text-sm font-medium transition-colors hover:text-primary hover:bg-accent rounded-md"
              >
                Contact
              </a>
              <div className="border-t pt-4 mt-4 space-y-2">
                <Button variant="ghost" className="w-full justify-start" onClick={onLoginClick}>
                  Sign In
                </Button>
                <Button className="w-full justify-start" onClick={onLoginClick}>
                  Get Started
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
