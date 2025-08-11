import type { Metadata } from "next";
import { Inter } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import { AuthProvider } from '@/components/providers/AuthProvider'
import "./globals.css";

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Roshan Institute',
  description: 'Master in-demand skills with expert-led courses, hands-on projects, and personalized career support. Join thousands of learners who have transformed their careers.',
  keywords: 'online courses, education, programming, data science, design, marketing, ajira, kenya, computer packages, free courses, free computer packages, free learning, marketable skills',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
