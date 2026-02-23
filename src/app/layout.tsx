import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Autotagger Dashboard',
  description: 'Real-time pipeline monitoring dashboard',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} bg-neutral-950 text-neutral-100 min-h-screen`} suppressHydrationWarning>{children}</body>
    </html>
  )
}
