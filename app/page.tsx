import { BeforeAfter } from '@/components/before-after'
import { EstimateForm } from '@/components/estimate-form'
import { Hero } from '@/components/hero/hero'
import { Owner } from '@/components/owner'
import { Process } from '@/components/process'
import { Services } from '@/components/services'
import { MobileActionBar, SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { services, site } from '@/lib/site'

const localBusinessJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${site.url}/#business`,
  name: site.name,
  founder: { '@type': 'Person', name: site.owner.name },
  url: site.url,
  telephone: site.phoneE164,
  description: site.description,
  image: `${site.url}/images/hero-yard.png`,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Yard services',
    itemListElement: services.map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.name, description: s.description },
    })),
  },
}

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd).replace(/</g, '\\u003c') }}
      />
      <SiteHeader />
      <main>
        <Hero />
        <BeforeAfter />
        <Services />
        <Process />
        <Owner />
        <section
          id="estimate"
          aria-labelledby="estimate-title"
          className="scroll-mt-16 bg-secondary px-5 py-16 md:px-12 md:py-28 lg:px-20"
        >
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
              <h2
                id="estimate-title"
                className="text-balance font-heading text-4xl font-extrabold tracking-tight text-primary md:text-6xl"
              >
                Show us the mess
              </h2>
              <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
                Tell us what&apos;s going on and add a few photos if you can. We&apos;ll follow up with a free,
                no-obligation estimate.
              </p>
            </div>
            <div className="relative">
              <EstimateForm />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <MobileActionBar />
    </>
  )
}
