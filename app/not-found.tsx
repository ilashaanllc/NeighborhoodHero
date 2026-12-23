import Link from 'next/link'
import { MobileActionBar, SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'

export default function NotFound() {
  return (
    <>
      <SiteHeader estimateHref="/#estimate" />
      <main className="flex min-h-[60svh] flex-col items-start justify-center gap-5 px-5 py-16 md:px-12 lg:px-20">
        <h1 className="text-balance font-heading text-4xl font-extrabold tracking-tight text-primary md:text-6xl">
          This page got hauled away
        </h1>
        <p className="text-lg text-muted-foreground">The link may be old or mistyped.</p>
        <Link href="/" className="inline-flex min-h-12 items-center rounded-button bg-accent px-7 font-bold text-accent-foreground">
          Go to the home page
        </Link>
      </main>
      <SiteFooter estimateHref="/#estimate" />
      <MobileActionBar estimateHref="/#estimate" />
    </>
  )
}
