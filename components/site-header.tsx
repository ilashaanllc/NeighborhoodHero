import { Leaf, Phone } from 'lucide-react'
import { site } from '@/lib/site'

const nav = [
  { href: '#services', label: 'Services' },
  { href: '#process', label: 'How it works' },
  { href: '#results', label: 'Results' },
  { href: '#estimate', label: 'Free estimate' },
]

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-accent" aria-hidden="true">
        <Leaf className="size-5" strokeWidth={2.5} />
      </span>
      <span className="font-heading text-lg font-extrabold leading-none tracking-tight">Neighborhood Hero</span>
    </span>
  )
}

export function SiteHeader() {
  return (
    <header className="relative z-20 flex h-16 items-center justify-between px-5 md:px-12 lg:px-20">
      <a href="#top" className="text-primary" aria-label={`${site.name} home`}>
        <Logo />
      </a>
      <nav aria-label="Main" className="hidden md:block">
        <ul className="flex items-center gap-8 text-sm font-semibold text-foreground">
          {nav.map((item) => (
            <li key={item.href}>
              <a href={item.href} className="underline-offset-4 hover:text-primary hover:underline">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a
        href={site.phoneHref}
        className="hidden min-h-11 items-center gap-2 rounded-full border-2 border-primary px-4 text-sm font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground sm:inline-flex"
      >
        <Phone className="size-4" aria-hidden="true" />
        {site.phoneDisplay}
      </a>
    </header>
  )
}
