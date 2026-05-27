import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Playfair_Display, IBM_Plex_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", weight: ['400', '500', '600', '700'] });
const ibmMono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-code", weight: ['400', '500'] });

export const metadata: Metadata = {
  title: 'Spark',
  description: 'A curiosity feed for the intellectually curious',
  generator: 'v0.app',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Spark',
  },
  icons: {
    icon: [
      { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Spark',
    description: 'A curiosity feed for the intellectually curious',
    images: [{ url: '/og-image.png', width: 1200, height: 1200, alt: 'Spark' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Spark',
    description: 'A curiosity feed for the intellectually curious',
    images: ['/og-image.png'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#0a0a0a',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html 
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${playfair.variable} ${ibmMono.variable} bg-spark-bg`}
    >
      <body className="font-sans antialiased bg-spark-bg text-spark-text">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
