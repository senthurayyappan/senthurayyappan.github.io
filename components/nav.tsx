'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ThemeSwitch } from './theme-switch'
import { SketchArrow } from './SketchArrow'
import { GitHubIcon, LinkedInIcon } from './SocialIcons'
import { Button } from '@senthur/sa-ui/react'
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/blog', label: 'Blog' },
  { href: '/publications', label: 'Publications' },
  { href: '/stats', label: 'Stats' },
]

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="M3.5 6.5l8.5 6 8.5-6" />
    </svg>
  )
}

function RssIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
      <path d="M5.5 17a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 10c6.08 0 11 4.92 11 11h-3.5c0-4.14-3.36-7.5-7.5-7.5V10zm0-7c10.49 0 19 8.51 19 19h-3.5C18.5 14.6 10.4 6.5 3 6.5V3z" />
    </svg>
  )
}

function MenuIcon({ open = false }: { open?: boolean }) {
  return (
    <svg className="comic-menu-icon" viewBox="0 0 32 32" aria-hidden="true">
      {open ? (
        <>
          <path d="M7 7.5c5.8 5.6 11.9 11.3 18 17.1" />
          <path d="M24.7 7.1C19 13.2 13.1 19 7.3 24.8" />
        </>
      ) : (
        <>
          <path d="M5.2 8.2c7.1-.5 14.2-.3 21.5.1" />
          <path d="M4.8 15.9c7.5.5 14.8.2 22.3-.2" />
          <path d="M5.3 23.5c7-.3 14.1-.2 21.3.2" />
        </>
      )}
    </svg>
  )
}

function NavList({ pathname, onClick }: { pathname: string; onClick?: () => void }) {
  return (
    <ul className="sidenav-list">
      {navItems.map(({ href, label }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
        return (
          <li key={href}>
            <Link href={href} onClick={onClick} aria-current={active ? 'page' : undefined}>
              <span className="sa-mark" data-sa-mark="underline" data-sa-trigger="interaction">
                {label}
              </span>
              <SketchArrow className="sn-arrow" />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function SocialRow() {
  return (
    <div className="sidenav-social" aria-label="Elsewhere">
      <a className="sa-mark" data-sa-mark="circle" data-sa-trigger="interaction" href="https://github.com/senthurayyappan" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GitHubIcon /></a>
      <a className="sa-mark" data-sa-mark="circle" data-sa-trigger="interaction" href="https://www.linkedin.com/in/imsenthur/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><LinkedInIcon /></a>
      <a className="sa-mark" data-sa-mark="circle" data-sa-trigger="interaction" href="mailto:senthur@umich.edu" aria-label="Email"><MailIcon /></a>
      <a className="sa-mark" data-sa-mark="circle" data-sa-trigger="interaction" href="/rss" aria-label="RSS"><RssIcon /></a>
      <PreferenceControls />
    </div>
  )
}

function PreferenceControls() {
  return (
    <div className="site-preferences">
      <ThemeSwitch />
    </div>
  )
}

export function Navbar() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerCloseButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname() || '/';

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false)
    requestAnimationFrame(() => menuButtonRef.current?.focus())
  }, [])

  useEffect(() => {
    if (!isSidebarOpen) return

    drawerCloseButtonRef.current?.focus()

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeSidebar()
    }

    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = ''
    }
  }, [closeSidebar, isSidebarOpen])

  return (
    <>
      <aside className="sidenav hidden md:block tracking-tight">
        <Link href="/" className="sidenav-mark" aria-label="Senthur Ayyappan - home" data-sketch="off">
          {/* One file for all three marks, deliberately.

              The desktop sidebar and the two mobile marks are all in the DOM at every
              width -- only CSS hides them -- and a display:none <img> with a src still
              downloads. Picking a per-breakpoint size therefore costs every visitor
              BOTH files. 500 is sized for the largest of the three (188 CSS px here,
              so 2.7x) and is then free for the other two.

              The art is square: the old 220x120 reserved the wrong shape and shifted
              the sidebar on first paint. */}
          <Image src="/logo/500.png" alt="Senthur Ayyappan" width={192} height={192} priority />
        </Link>
        <nav aria-label="Sections"><NavList pathname={pathname} /></nav>
        <SocialRow />
      </aside>

      <div className="md:hidden mobile-masthead">
        <div className="mobile-masthead-control mobile-masthead-preferences">
          <PreferenceControls />
        </div>
        <Link href="/" onClick={() => setSidebarOpen(false)} className="mobile-masthead-logo" data-sketch="off">
          {/* 112 CSS px wide, cover-cropped to a 48px band -- 4.5x from the shared file. */}
          <Image src="/logo/500.png" alt="SA" fill sizes="112px" unoptimized priority />
        </Link>
        <Button
          ref={menuButtonRef}
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation"
          aria-expanded={isSidebarOpen}
          aria-controls="mobile-navigation"
          aria-hidden={isSidebarOpen}
          tabIndex={isSidebarOpen ? -1 : undefined}
          className="comic-menu-button"
          cellClassName={`mobile-masthead-menu ${isSidebarOpen ? 'is-drawer-open' : ''}`}
          icon={<MenuIcon open={isSidebarOpen} />}
        />
      </div>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-30 md:hidden bg-[rgba(21,19,13,.38)]" onClick={closeSidebar} />
      )}
      <aside
        id="mobile-navigation"
        className={`mobile-drawer md:hidden ${isSidebarOpen ? 'is-open' : ''}`}
        aria-hidden={!isSidebarOpen}
      >
        <div className="flex items-center justify-between">
          <Link href="/" onClick={() => setSidebarOpen(false)} className="relative w-28 h-12 overflow-hidden" data-sketch="off">
            {/* Contained into a 48px-tall box, so this needs 48 CSS px at most. */}
            <Image src="/logo/500.png" alt="SA" fill style={{ objectFit: 'contain', objectPosition: 'left center' }} />
          </Link>
          <Button ref={drawerCloseButtonRef} onClick={closeSidebar} aria-label="Close navigation" className="comic-menu-button" icon={<MenuIcon open />} />
        </div>
        <nav aria-label="Mobile sections"><NavList pathname={pathname} onClick={() => setSidebarOpen(false)} /></nav>
        <SocialRow />
      </aside>
    </>
  )
}
