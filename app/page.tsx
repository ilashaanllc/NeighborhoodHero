import { BeforeAfter } from '@/components/before-after'
import { EstimateSection } from '@/components/estimate-section'
import { Hero } from '@/components/hero/hero'
import { Owner } from '@/components/owner'
import { Process } from '@/components/process'
import { Services } from '@/components/services'
import { MobileActionBar, SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { ogImage, services, site } from '@/lib/site'

const localBusinessJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${site.url}/#business`,
  name: site.name,
  areaServed: site.serviceArea.map((name) => ({ '@type': 'City', name })),
  openingHours: 'Mo-Su 00:00-23:59',
  founder: { '@type': 'Person', name: site.owner.name },
  url: site.url,
  telephone: site.phoneE164,
  description: site.description,
  image: `${site.url}${ogImage.url}`,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Yard services',
    itemListElement: services.map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.name, description: s.description, url: `${site.url}/services/${s.id}` },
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
        <EstimateSection />
      </main>
      <SiteFooter />
      <MobileActionBar />
    </>
  )
}
