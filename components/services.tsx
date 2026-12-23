import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { services, type ServiceId } from '@/lib/site'

const FEATURED: ServiceId[] = ['yard-cleanup', 'fence-painting']
const featured = services.filter((s) => FEATURED.includes(s.id))
const rest = services.filter((s) => !FEATURED.includes(s.id))

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-16 px-5 py-16 md:px-12 md:py-28 lg:px-20">
      <div className="mb-8 flex max-w-2xl flex-col gap-4 md:mb-12">
        <h2 id="services-title" className="text-balance font-heading text-4xl font-extrabold tracking-tight text-primary md:text-6xl">
          One crew for the whole yard
        </h2>
        <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
          From weekly mowing to the overgrown corner nobody wants to deal with, for homes and businesses.
        </p>
      </div>

      <ul className="grid gap-y-5 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-4">
        {featured.map((service) => (
          <li key={service.id} className="sm:col-span-2">
            <Link
              href={`/services/${service.id}`}
              className="group flex h-full flex-col overflow-hidden rounded-3xl bg-primary text-primary-foreground"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={`/images/services/${service.id}.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5 md:p-8">
                <h3 className="font-heading text-2xl font-extrabold tracking-tight md:text-4xl">{service.name}</h3>
                <p className="max-w-lg leading-relaxed text-primary-foreground/90">{service.description}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-1 font-bold underline-offset-4 group-hover:underline">
                  See what we take care of
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </li>
        ))}
        {rest.map((service) => (
          <li key={service.id}>
            <Link href={`/services/${service.id}`} className="group flex items-center gap-4 sm:flex-col sm:items-stretch">
              <span className="relative block size-24 shrink-0 overflow-hidden rounded-2xl bg-secondary sm:aspect-[3/2] sm:size-auto sm:w-full">
                <Image
                  src={`/images/services/${service.id}.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 96px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </span>
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading text-xl font-extrabold tracking-tight text-primary underline-offset-4 group-hover:underline md:text-2xl">
                    {service.name}
                  </h3>
                  <ArrowRight
                    className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
                <span className="text-pretty leading-snug text-muted-foreground md:leading-relaxed">{service.description}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
