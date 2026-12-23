'use client'

import { useEffect, useRef, useState } from 'react'
import { Menu, Phone, X } from 'lucide-react'
import { site } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Logo } from './logo'

const sections = [
  { href: '/#results', label: 'Results' },
  { href: '/#services', label: 'Services' },
  { href: '/#process', label: 'How it works' },
  { href: '/#owner', label: 'About' },
]

export function SiteHeader({ estimateHref = '#estimate' }: { estimateHref?: string }) {
  const nav = [...sections, { href: estimateHref, label: 'Free estimate' }]
  const [open, setOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    const onPointer = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-background px-5 md:px-12 lg:px-20"
    >
      <a href="/" className="text-primary" aria-label={`${site.name} home`} onClick={() => setOpen(false)}>
        <Logo />
      </a>
      <nav aria-label="Main" className="hidden lg:block">
        <ul className="flex items-center gap-8 text-sm font-semibold text-foreground">
          {nav.map((item) => (
            <li key={item.href}>
              <a href={item.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-primary hover:underline">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-2">
        <a
          href={site.phoneHref}
          className="hidden min-h-11 items-center gap-2 rounded-full border-2 border-primary px-4 text-sm font-bold tabular-nums text-primary transition-colors hover:bg-primary hover:text-primary-foreground md:inline-flex"
        >
          <Phone className="size-4" aria-hidden="true" />
          {site.phoneDisplay}
        </a>
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
          className="-mr-2 flex size-11 items-center justify-center rounded-full text-primary hover:bg-secondary lg:hidden"
        >
          {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
        </button>
      </div>
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        className={cn(
          'absolute inset-x-0 top-full border-b border-border bg-background px-5 pb-4 pt-2 shadow-lg md:px-12 lg:hidden',
          !open && 'hidden',
        )}
      >
        <ul>
          {nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center font-heading text-xl font-extrabold text-primary"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
