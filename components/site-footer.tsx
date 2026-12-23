import { Camera, ClipboardList, Phone } from 'lucide-react'
import { services, site } from '@/lib/site'
import { Logo } from './logo'

export function SiteFooter() {
  return (
    <footer className="bg-foreground px-5 pb-28 pt-16 text-background md:px-12 md:pb-12 lg:px-20">
      <div className="grid gap-10 md:grid-cols-3">
        <div className="flex flex-col gap-4">
          <span className="text-background">
            <Logo />
          </span>
          <p className="max-w-xs leading-relaxed text-background/75">
            Lawn care, tree trimming, leaf cleanup, junk removal and yard cleanups.
          </p>
        </div>
        <nav aria-label="Services">
          <h2 className="mb-4 font-heading text-lg font-extrabold">Services</h2>
          <ul className="flex flex-col gap-2 text-background/75">
            {services.map((s) => (
              <li key={s.id}>
                <a href="#services" className="hover:text-background hover:underline">
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col items-start gap-4">
          <h2 className="font-heading text-lg font-extrabold">Get in touch</h2>
          <a
            href={site.phoneHref}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 font-bold text-accent-foreground"
          >
            <Phone className="size-4" aria-hidden="true" />
            {site.phoneDisplay}
          </a>
          <a href="#estimate" className="font-semibold text-background underline underline-offset-4">
            Request a free estimate
          </a>
        </div>
      </div>
      <p className="mt-12 border-t border-background/15 pt-6 text-sm text-background/75">
        &copy; {new Date().getFullYear()} {site.name}. All rights reserved.
      </p>
    </footer>
  )
}

const barItem = 'flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-sm font-bold'

export function MobileActionBar() {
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
      <a href="#estimate" className={`${barItem} bg-accent text-accent-foreground`}>
        <ClipboardList className="size-5" aria-hidden="true" />
        Estimate
      </a>
    </nav>
  )
}
