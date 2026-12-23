import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Camera, Check, ChevronDown, Phone } from 'lucide-react'
import { EstimateSection } from '@/components/estimate-section'
import { MobileActionBar, SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { servicePages, sharedFaqs } from '@/lib/service-pages'
import { ogImage, services, site } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.id }))
}

const findService = (slug: string) => services.find((s) => s.id === slug)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = findService((await params).slug)
  if (!service) return {}
  const description = servicePages[service.id].metaDescription
  const url = `/services/${service.id}`
  const title = `${service.name} in ${site.region} | ${site.name}`
  return {
    title: `${service.name} in ${site.region}`,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', url, siteName: site.name, title, description, images: [ogImage] },
    twitter: { card: 'summary_large_image', title, description, images: [ogImage.url] },
  }
}

export default async function ServicePage({ params }: Props) {
  const service = findService((await params).slug)
  if (!service) notFound()
  const page = servicePages[service.id]
  const others = services.filter((s) => s.id !== service.id)
  const url = `${site.url}/services/${service.id}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: service.name,
        description: page.metaDescription,
        url,
        areaServed: site.serviceArea.map((name) => ({ '@type': 'City', name })),
        provider: { '@type': 'LocalBusiness', '@id': `${site.url}/#business`, name: site.name, telephone: site.phoneE164 },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
          { '@type': 'ListItem', position: 2, name: service.name, item: url },
        ],
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <SiteHeader />
      <main>
        <section aria-labelledby="service-title" className="[--ring:var(--accent)] bg-primary text-primary-foreground lg:grid lg:grid-cols-2">
          <div className="flex flex-col items-start justify-center gap-5 px-5 pb-10 pt-4 md:px-12 md:py-16 lg:min-h-[34rem] lg:px-20">
            <Link
              href="/#services"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary-foreground/90 underline-offset-4 hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              All services
            </Link>
            <h1 id="service-title" className="text-balance font-heading text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
              {page.heading}
            </h1>
            <p className="max-w-xl text-pretty text-lg leading-relaxed text-primary-foreground/90">{page.intro}</p>
            <div className="hidden gap-3 md:flex md:flex-wrap">
              <a
                href="#estimate"
                className="inline-flex min-h-12 items-center rounded-button bg-accent px-7 font-bold text-accent-foreground transition-[filter] hover:brightness-95"
              >
                Get a free estimate
              </a>
              <a
                href={site.phoneHref}
                className="inline-flex min-h-12 items-center gap-2 rounded-button border-2 border-primary-foreground px-7 font-bold tabular-nums transition-colors hover:bg-primary-foreground hover:text-primary"
              >
                <Phone className="size-4" aria-hidden="true" />
                {site.phoneDisplay}
              </a>
            </div>
          </div>
          <div className="relative aspect-[3/2] lg:aspect-auto">
            <Image
              src={`/images/services/${service.id}.webp`}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </section>

        <section className="grid gap-12 px-5 py-16 md:grid-cols-2 md:gap-16 md:px-12 md:py-24 lg:px-20">
          <div>
            <h2 className="mb-6 font-heading text-3xl font-extrabold tracking-tight text-primary md:text-4xl">What we take care of</h2>
            <ul className="flex flex-col gap-4 text-lg">
              {page.included.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="mt-1 size-5 shrink-0 text-primary" strokeWidth={3} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-6 font-heading text-3xl font-extrabold tracking-tight text-primary md:text-4xl">Photos that help us quote</h2>
            <ul className="flex flex-col gap-4 text-lg">
              {page.photoTips.map((tip) => (
                <li key={tip} className="flex items-start gap-3">
                  <Camera className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
                  {tip}
                </li>
              ))}
            </ul>
            <a
              href={site.smsHref}
              className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-button bg-primary px-7 font-bold text-primary-foreground transition-[filter] hover:brightness-95"
            >
              Text us your photos
            </a>
          </div>
        </section>

        <EstimateSection defaultService={service.id} />

        <section aria-labelledby="faq-title" className="px-5 py-16 md:px-12 md:py-24 lg:px-20">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <h2 id="faq-title" className="text-balance font-heading text-4xl font-extrabold tracking-tight text-primary md:text-5xl">
              Good to know
            </h2>
            <div className="border-t border-input">
              {[...page.faqs, ...sharedFaqs].map((faq) => (
                <details key={faq.q} className="group border-b border-input">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-bold text-primary [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <ChevronDown
                      className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="max-w-prose pb-5 text-pretty leading-relaxed text-muted-foreground">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>

          <nav aria-labelledby="other-title" className="mx-auto mt-16 max-w-6xl">
            <h2 id="other-title" className="mb-4 font-heading text-2xl font-extrabold tracking-tight text-primary">
              We can also help with
            </h2>
            <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-5">
              {others.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/services/${s.id}`}
                    className="group flex min-h-14 items-center justify-between gap-3 border-b border-input text-lg font-bold text-primary underline-offset-4 hover:underline"
                  >
                    {s.name}
                    <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </section>
      </main>
      <SiteFooter />
      <MobileActionBar />
    </>
  )
}
