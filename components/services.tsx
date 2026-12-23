import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { services } from '@/lib/site'

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-16 px-5 py-16 md:px-12 md:py-28 lg:px-20">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
          <h2 id="services-title" className="text-balance font-heading text-4xl font-extrabold tracking-tight text-primary md:text-6xl">
            One crew for the whole yard
          </h2>
          <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
            From weekly mowing to the overgrown corner nobody wants to deal with, for homes and businesses.
          </p>
        </div>
        <ul className="border-t border-input">
          {services.map((service) => (
            <li key={service.id} className="border-b border-input">
              <Link href={`/services/${service.id}`} className="group flex items-center justify-between gap-4 py-4 md:gap-8 md:py-6">
                <div className="flex flex-col gap-1">
                  <h3 className="font-heading text-2xl font-extrabold tracking-tight text-primary underline-offset-4 group-hover:underline md:text-3xl">
                    {service.name}
                  </h3>
                  <p className="text-pretty leading-snug text-muted-foreground">{service.description}</p>
                </div>
                <ArrowRight
                  className="size-6 shrink-0 text-primary transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
