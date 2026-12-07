import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Teacher Account Setup',
  robots: {
    index: false,
    follow: false,
  },
}

export default function TeacherSignupLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
