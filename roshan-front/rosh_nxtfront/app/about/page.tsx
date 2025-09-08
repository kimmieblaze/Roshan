'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Header } from '@/components/Header'
import { PublicHeader } from '@/components/PublicHeader'
import { useAuth } from '@/components/providers/AuthProvider'
import { useRouter } from 'next/navigation'
import {
  GraduationCap,
  Users,
  Award,
  Target,
  Heart,
  Lightbulb,
  Handshake,
  ChevronRight,
  MapPin,
  Phone,
  Mail
} from 'lucide-react'
import Image from 'next/image'

export default function AboutUsPage() {
  const { user } = useAuth()
  const router = useRouter()

  const handleGetStarted = () => {
    if (user) {
      router.push('/courses')
    } else {
      router.push('/login')
    }
  }

  const stats = [
    { icon: Users, label: 'Students Trained', value: '10,000+' },
    { icon: GraduationCap, label: 'Courses Completed', value: '25,000+' },
    { icon: Award, label: 'Industry Certifications', value: '500+' },
    { icon: Target, label: 'Countries Reached', value: '15+' }
  ]

  const values = [
    {
      icon: Target,
      title: 'Excellence in Education',
      description: 'We deliver world-class education that meets international standards.'
    },
    {
      icon: Heart,
      title: 'Student-Centered Approach',
      description: 'Every decision puts students first with personalized learning experiences.'
    },
    {
      icon: Lightbulb,
      title: 'Innovation & Technology',
      description: 'Cutting-edge technologies and innovative teaching methods.'
    },
    {
      icon: Handshake,
      title: 'Industry Partnership',
      description: 'Strong connections with leading companies for job-ready graduates.'
    }
  ]

  const achievements = [
    { year: '2018', title: 'Foundation', description: 'Founded with a vision to democratize tech education in Kenya.' },
    { year: '2020', title: 'Digital Transformation', description: 'Transitioned to hybrid learning, reaching students across Africa.' },
    { year: '2022', title: 'Corporate Partnerships', description: 'Established partnerships with leading tech companies.' },
    { year: '2024', title: 'AI Integration', description: 'Launched AI-powered personalized learning paths.' }
  ]

  return (
    <div className="min-h-screen bg-background">
      {user ? (
        <Header currentView="about" onViewChange={() => {}} />
      ) : (
        <PublicHeader onLoginClick={() => router.push('/login')} />
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50"></div>
        <div className="relative container mx-auto px-4 text-center space-y-8 max-w-4xl">
          <Badge variant="secondary" className="mb-4">About Roshan</Badge>
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Empowering Africa&apos;s Tech Leaders
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Since 2018, Roshan has been transforming careers through practical,
            industry-relevant training programs across Africa.
          </p>
          <Button size="lg" onClick={handleGetStarted}>
            Start Your Journey <ChevronRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge variant="outline">Our Mission</Badge>
                <h2 className="text-3xl font-bold">Transforming Lives Through Technology</h2>
                <p className="text-lg text-muted-foreground">
                  Provide world-class, practical technology education that empowers individuals
                  to thrive in the digital economy.
                </p>
              </div>

              <div className="space-y-4">
                <Badge variant="outline">Our Vision</Badge>
                <h3 className="text-2xl font-bold">Expand our Techhub</h3>
                <p className="text-lg text-muted-foreground">
                  Roshan envisions expanding as fast as possible to train
                  skilled professionals who drive innovation countrywide.
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square rounded-2xl overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=600&fit=crop"
                  alt="Students collaborating"
                  width={600}
                  height={600}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <Badge variant="secondary">Our Values</Badge>
            <h2 className="text-3xl font-bold">What Drives Us Forward</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="group hover:shadow-lg transition-all duration-300">
                <CardHeader className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                    <value.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{value.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground text-sm">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <Badge variant="outline">Our Journey</Badge>
            <h2 className="text-3xl font-bold">Key Milestones</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {achievements.map((milestone, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-6">
                  <Badge variant="default" className="mb-4">{milestone.year}</Badge>
                  <h3 className="font-bold text-lg mb-2">{milestone.title}</h3>
                  <p className="text-muted-foreground text-sm">{milestone.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Location & Contact */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <Badge variant="secondary">Visit Us</Badge>
            <h2 className="text-3xl font-bold">Find Our Main Campus</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Map */}
            <div className="relative">
              <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.8198066!2d36.7821!3d-1.2864!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMcKwMTcnMTEuMCJTIDM2wrA0NicwNy42IkU!5e0!3m2!1sen!2ske!4v1234567890"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Roshan Training Institute Location"
                ></iframe>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-xl font-semibold">Contact Information</h3>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <h4 className="font-medium">Address</h4>
                    <p className="text-muted-foreground">
                      Westlands, Nairobi<br />
                      Kenya
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <h4 className="font-medium">Phone</h4>
                    <p className="text-muted-foreground">+254 700 123 456</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <h4 className="font-medium">Email</h4>
                    <p className="text-muted-foreground">info@roshan.co.ke</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-semibold">Office Hours</h3>
                <div className="space-y-2 text-muted-foreground">
                  <p>Monday - Friday: 8:00 AM - 6:00 PM</p>
                  <p>Saturday: 9:00 AM - 4:00 PM</p>
                  <p>Sunday: Closed</p>
                </div>
              </div>

              <Button onClick={() => window.open('https://maps.google.com/?q=Westlands,Nairobi', '_blank')}>
                Get Directions
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center space-y-8">
          <h2 className="text-3xl font-bold">Ready to Transform Your Career?</h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Join thousands of professionals who have transformed their careers with Roshan.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" onClick={handleGetStarted}>
              Explore Our Courses
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-primary">
              Contact Our Team
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
