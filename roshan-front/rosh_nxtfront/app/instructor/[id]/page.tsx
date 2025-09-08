'use client'

import { InstructorProfile } from '@/components/InstructorProfile'
import { use } from 'react'

interface InstructorPageProps {
  params: Promise<{ id?: string }>
}

export default function InstructorPage({ params }: InstructorPageProps) {
  const resolvedParams = use(params)
  const instructorId = resolvedParams?.id || ''

  if (!instructorId) {
    return <div>Invalid instructor ID</div>
  }

  return <InstructorProfile instructorId={instructorId} />
}
