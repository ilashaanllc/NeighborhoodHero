import Image from 'next/image'
import { Camera, Phone } from 'lucide-react'
import { reviews, site } from '@/lib/site'
import { LogoMark } from './logo'

export function Owner() {
  const { owner, serviceArea } = site
  return (
    <section id="owner" aria-labelledby="owner-title" className="scroll-mt-16 px-5 py-16 md:px-12 md:py-28 lg:px-20">
      <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-[2fr_3fr] md:gap-16">
        {owner.photo ? (
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl">
            <Image src={owner.photo} alt={owner.name} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
          </div>
        ) : (
          <LogoMark className="w-28 md:w-full md:max-w-sm" />
        )}
        <div className="flex flex-col items-start gap-5">
          <h2 id="owner-title" className="text-balance font-heading text-4xl font-extrabold tracking-tight text-primary md:text-6xl">
            You deal with {owner.name.split(' ')[0]}, the owner
          </h2>
          <p className="max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
            Neighborhood Hero is locally owned and run by {owner.name}. Call, or text a photo of the yard, and get a free
            estimate for your home or business.
          </p>
          {serviceArea.length > 0 && (
            <p className="max-w-xl leading-relaxed">
              <strong>Serving {site.region} and surrounding areas:</strong> {serviceArea.join(', ')}.
            </p>
          )}
          <p className="font-bold text-primary">{site.hours}</p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <a
              href={site.smsHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 font-bold text-primary-foreground transition-transform hover:-translate-y-0.5"
            >
              <Camera className="size-5" aria-hidden="true" />
              Text a photo
            </a>
            <a
              href={site.phoneHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-primary px-7 font-bold tabular-nums text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <Phone className="size-4" aria-hidden="true" />
              {site.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      {reviews.length > 0 && (
        <div className="mx-auto mt-16 max-w-6xl border-t border-input pt-12 md:mt-24 md:pt-16">
          <h2 className="mb-8 text-balance font-heading text-3xl font-extrabold tracking-tight text-primary md:text-4xl">
            What neighbors are saying
          </h2>
          <ul className="grid gap-10 md:grid-cols-3">
          {reviews.map((review) => (
            <li key={review.quote}>
              <figure className="flex flex-col gap-3">
                <blockquote className="text-pretty font-heading text-xl font-semibold leading-snug text-primary">
                  &ldquo;{review.quote}&rdquo;
                </blockquote>
                <figcaption className="text-muted-foreground">
                  {review.name}
                  {review.city ? `, ${review.city}` : null}
                </figcaption>
              </figure>
            </li>
          ))}
          </ul>
        </div>
      )}
    </section>
  )
}
