
const steps = [
  {
    title: 'Tell us about your yard',
    body: 'Send the estimate form with a few photos, or just give us a call.',
  },
  {
    title: 'Get your free estimate',
    body: 'We look over the job and send you a clear quote before any work starts.',
  },
  {
    title: 'We rescue your yard',
    body: 'Our crew shows up, does the work and hauls the mess away with us.',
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
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-2xl font-extrabold text-accent-foreground">
                  {i + 1}
                </span>
                {i < steps.length - 1 && (
                  <span aria-hidden="true" className="hidden h-0.5 flex-1 rounded-full bg-primary-foreground/25 md:block" />
                )}
              </div>
              <h3 className="font-heading text-2xl font-extrabold tracking-tight">{step.title}</h3>
              <p className="max-w-sm leading-relaxed text-primary-foreground/85">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
