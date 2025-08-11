import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Check if the user is authenticated by looking for user data in the request
  // In a real app, you'd check for a valid JWT token or session
  const isAuthPage = request.nextUrl.pathname === '/login'
  const isProtectedPage = ['/dashboard', '/courses', '/schedule'].some(path => 
    request.nextUrl.pathname.startsWith(path)
  )

  // If user is on auth page and is already logged in, redirect to dashboard
  if (isAuthPage) {
    // We can't access localStorage in middleware, so we'll handle this client-side
    return NextResponse.next()
  }

  // For protected pages, we'll handle authentication client-side
  // since we can't access localStorage in middleware
  if (isProtectedPage) {
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/courses/:path*', '/schedule/:path*', '/login']
}