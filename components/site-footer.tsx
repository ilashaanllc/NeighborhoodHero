import Link from 'next/link'
import { Camera, ClipboardList, Phone } from 'lucide-react'
import { services, site } from '@/lib/site'
import { Logo } from './logo'

type Props = { estimateHref?: string }

export function SiteFooter({ estimateHref = '#estimate' }: Props) {
  return (
    <footer className="[--ring:var(--accent)] bg-primary px-5 pb-28 pt-16 text-background md:px-12 md:pb-12 lg:px-20">
      <div className="grid gap-10 md:grid-cols-3">
        <div className="flex flex-col gap-4">
          <span className="text-background">
            <Logo />
          </span>
          <p className="max-w-xs leading-relaxed text-background/75">
            Lawn care, tree trimming, leaf cleanup, junk removal, fence painting and yard cleanups.
          </p>
          <p className="max-w-xs leading-relaxed text-background/75">
            Serving {site.region} and surrounding areas.
            <br />
            {site.hours}.
          </p>
        </div>
        <nav aria-label="Services">
          <h2 className="mb-4 font-heading text-lg font-extrabold">Services</h2>
          <ul className="flex flex-col gap-2 text-background/75">
            {services.map((s) => (
              <li key={s.id}>
                <Link href={`/services/${s.id}`} className="hover:text-background hover:underline">
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col items-start gap-4">
          <h2 className="font-heading text-lg font-extrabold">Get in touch</h2>
          <a
            href={site.phoneHref}
            className="inline-flex min-h-12 items-center gap-2 rounded-button bg-accent px-6 font-bold text-accent-foreground"
          >
            <Phone className="size-4" aria-hidden="true" />
            {site.phoneDisplay}
          </a>
          <a href={estimateHref} className="font-semibold text-background underline underline-offset-4">
            Request a free estimate
          </a>
        </div>
      </div>
      <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-background/15 pt-6 text-sm text-background/75">
        <p>
          &copy; {new Date().getFullYear()} {site.name}. All rights reserved.
        </p>
        <Link href="/privacy" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-background">
          Privacy
        </Link>
      </div>
    </footer>
  )
}

const barItem = 'flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-button text-sm font-bold'

export function MobileActionBar({ estimateHref = '#estimate' }: Props) {
  return (
    <nav
      aria-label="Contact"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 gap-2 border-t border-border bg-background px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <a href={site.phoneHref} className={`${barItem} text-primary`}>
        <Phone className="size-5" aria-hidden="true" />
        Call
      </a>
      <a href={site.smsHref} className={`${barItem} text-primary`}>
        <Camera className="size-5" aria-hidden="true" />
        Text a photo
      </a>
      <a href={estimateHref} className={`${barItem} bg-accent text-accent-foreground`}>
        <ClipboardList className="size-5" aria-hidden="true" />
        Estimate
      </a>
    </nav>
  )
}
