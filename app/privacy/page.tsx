import type { Metadata } from 'next'
import { MobileActionBar, SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy',
  description: `What ${site.name} collects through this website and how it is used.`,
  alternates: { canonical: '/privacy' },
}

const h2 = 'mt-6 font-heading text-2xl font-extrabold tracking-tight text-primary'

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader estimateHref="/#estimate" />
      <main className="px-5 py-12 md:px-12 md:py-20 lg:px-20">
        <div className="flex max-w-prose flex-col gap-4 text-pretty text-lg leading-relaxed">
          <h1 className="font-heading text-4xl font-extrabold tracking-tight text-primary md:text-6xl">Privacy</h1>
          <p>This page explains what {site.name} receives when you use this website, and what happens to it.</p>

          <h2 className={h2}>When you ask for an estimate</h2>
          <p>
            The form sends us your name, phone number, service address, the services you picked and, if you add them, your
            email, a message and photos. We use this to contact you, prepare your estimate and carry out the work.
          </p>
          <p>Your request reaches us by email, through an email delivery provider. This website does not keep its own copy.</p>

          <h2 className={h2}>When you call or text</h2>
          <p>We receive your phone number and whatever you send us, including photos. Your phone carrier&apos;s terms apply.</p>

          <h2 className={h2}>When you browse</h2>
          <p>
            Our hosting provider, Vercel, processes technical data such as your IP address to deliver the site and keep it
            secure. We also use Vercel Web Analytics to count visits. It does not use cookies.
          </p>

          <h2 className={h2}>Your information</h2>
          <p>
            To ask what we hold about you, or to have it corrected or deleted, call or text{' '}
            <a href={site.phoneHref} className="font-bold text-primary underline underline-offset-4">
              {site.phoneDisplay}
            </a>
            .
          </p>
          <p className="text-base text-muted-foreground">Last updated: December 23, 2026</p>
        </div>
      </main>
      <SiteFooter estimateHref="/#estimate" />
      <MobileActionBar estimateHref="/#estimate" />
    </>
  )
}
