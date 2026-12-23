import Image from 'next/image'

const steps = [
  {
    title: 'Tell us about your yard',
    body: 'Send the estimate form with a few photos, or just give us a call.',
    image: '/images/step-1.webp',
  },
  {
    title: 'Get your free estimate',
    body: 'We look over the job and send you a clear quote before any work starts.',
    image: '/images/step-2.webp',
  },
  {
    title: 'We rescue your yard',
    body: 'Our crew shows up, does the work and hauls the mess away with us.',
    image: '/images/step-3.webp',
  },
]

export function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="scroll-mt-16 bg-primary px-5 py-16 text-primary-foreground md:px-12 md:py-28 lg:px-20">
      <div className="mb-10 flex max-w-2xl md:mb-14 flex-col gap-4">
        <h2 id="process-title" className="text-balance font-heading text-4xl font-extrabold tracking-tight md:text-6xl">
          Three steps to a yard you&apos;re proud of
        </h2>
      </div>
      <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
        {steps.map((step, i) => (
          <li key={step.title}>
            <Image src={step.image} alt="" width={800} height={560} sizes="(min-width: 768px) 33vw, 100vw" className="mb-4 w-full max-w-72 md:mb-6 md:max-w-md" />
            <h3 className="flex items-center gap-3 font-heading text-2xl font-extrabold tracking-tight">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-xl text-accent-foreground">
                {i + 1}
              </span>
              {step.title}
            </h3>
            <p className="mt-3 max-w-sm leading-relaxed text-primary-foreground/85">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
