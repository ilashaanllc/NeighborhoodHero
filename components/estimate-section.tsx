import type { ServiceId } from '@/lib/site'
import { EstimateForm } from './estimate-form'

export function EstimateSection({ defaultService }: { defaultService?: ServiceId }) {
  return (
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
          <EstimateForm defaultService={defaultService} />
        </div>
      </div>
    </section>
  )
}
