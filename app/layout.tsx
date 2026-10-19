import '@senthur/sa-ui/styles.css'
import '@senthur/sa-ui/fonts.css'
import './globals.css'
import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Navbar } from '@/components/nav'
import Footer from '@/components/footer'
import { baseUrl } from './sitemap'
import { ThemeProvider } from 'next-themes'
import { LinkSketches } from '@/components/LinkSketches'

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'Senthur Ayyappan',
    template: '%s | Senthur Ayyappan',
  },
  description: 'PhD student at the Neurobionics Lab, U-M Robotics, working on robot codesign across mechanics, simulation, and control.',
  openGraph: {
    title: 'Senthur Ayyappan | PhD Student, Michigan Robotics',
    description: 'PhD student at the Neurobionics Lab, U-M Robotics, working on robot codesign across mechanics, simulation, and control.',
    url: baseUrl,
    siteName: 'Senthur Ayyappan',
    locale: 'en_US',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  // All six files exist under /logo/favicons, but only favicon.ico was ever declared,
  // so the apple-touch and android icons were generated, shipped and never asked for
  // -- an iOS home-screen shortcut fell back to a screenshot of the page.
  icons: {
    icon: [
      { url: '/logo/favicons/favicon.ico', sizes: '16x16 32x32 48x48' },
      { url: '/logo/favicons/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
      { url: '/logo/favicons/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: '/logo/favicons/apple-touch-icon.png',
  },
  manifest: '/logo/favicons/site.webmanifest',
}

// Handwriting everywhere is the default, except in article bodies, which stay in Geist
// unless the reader explicitly chose "full" -- data-font-preference marks that choice.
const fontPreferenceScript = "const a=matchMedia('(prefers-reduced-motion: reduce)').matches||matchMedia('(forced-colors: active)').matches,d=document.documentElement;let p=null;try{p=localStorage.getItem('sa-font-preference')}catch{}if(p==='full'||(p!=='selective'&&!a))d.classList.add('font-handwritten');if(p==='full')d.dataset.fontPreference='full'"

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full sa-root`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: fontPreferenceScript }} />
      </head>
      <body className="antialiased min-h-full">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <LinkSketches />
          <main className="site-shell">
            <Navbar />
            <div className="site-content">{children}</div>
          </main>
          <div className="site-footer"><Footer /></div>
        </ThemeProvider>
      </body>
    </html>
  )
}
