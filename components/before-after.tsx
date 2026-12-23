'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ChevronsLeftRight, ImageIcon } from 'lucide-react'
import { work } from '@/lib/site'

type Slot = { src?: string; alt: string }

/**
 * Pass real project photos via `before.src` / `after.src` (same aspect ratio,
 * ideally taken from the same spot). Until then, labelled placeholders render.
 */
function Panel({ slot, label, tone }: { slot: Slot; label: string; tone: 'before' | 'after' }) {
  if (slot.src) {
    return <Image src={slot.src} alt={slot.alt} fill sizes="(min-width: 1024px) 900px, 100vw" className="object-cover" />
  }
  const isBefore = tone === 'before'
  return (
    <div
      className={
        isBefore
          ? 'flex h-full w-full items-center justify-center bg-secondary text-secondary-foreground'
          : 'flex h-full w-full items-center justify-center bg-primary text-primary-foreground'
      }
      style={
        isBefore
          ? { backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 18px, rgb(25 76 41 / 0.07) 18px 36px)' }
          : undefined
      }
    >
      <div className="flex flex-col items-center gap-2 px-6 text-center">
        <ImageIcon className="size-8 opacity-70" aria-hidden="true" />
        <p className="font-heading text-xl font-extrabold">{label} photo</p>
        <p className="text-sm opacity-80">Placeholder &mdash; add a real project photo</p>
      </div>
    </div>
  )
}

export function BeforeAfter({
  before = {
    src: '/images/yard-before.png',
    alt: 'Example: a Texas brick ranch home with an overgrown lawn covered in leaves, fallen branches, a tire and scrap lumber',
  },
  after = {
    src: '/images/yard-after.png',
    alt: 'Example: the same style of home with a freshly mowed lawn, trimmed shrubs, a pruned live oak and no debris',
  },
  example = true,
}: {
  before?: Slot
  after?: Slot
  example?: boolean
}) {
  const [position, setPosition] = useState(50)

  return (
    <section id="results" aria-labelledby="results-title" className="scroll-mt-16 bg-secondary px-5 py-16 md:px-12 md:py-28 lg:px-20">
      <div className="mb-10 flex max-w-2xl flex-col gap-4">
        <h2 id="results-title" className="text-balance font-heading text-4xl font-extrabold tracking-tight text-primary md:text-6xl">
          See the difference
        </h2>
        <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
          Faded, weathered or overgrown: it doesn&apos;t have to stay that way.
        </p>
      </div>

      <ul className="mb-14 grid gap-8 md:mb-20 md:grid-cols-2">
        {work.map((job) => (
          <li key={job.src}>
            <Link href="/services/fence-painting" className="group block">
              <figure>
                <Image
                  src={job.src}
                  alt={job.alt}
                  width={1246}
                  height={832}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="aspect-[3/2] w-full rounded-lg object-cover"
                />
                <figcaption className="mt-3 font-heading text-xl font-extrabold tracking-tight text-primary underline-offset-4 group-hover:underline">{job.caption}</figcaption>
              </figure>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mb-6 flex max-w-2xl flex-col gap-2">
        <h3 className="font-heading text-2xl font-extrabold tracking-tight text-primary md:text-3xl">Now picture your yard</h3>
        <p className="text-pretty leading-relaxed text-muted-foreground">
          Drag the handle to compare.
          {example ? ' Example images, not a specific customer project.' : null}
        </p>
      </div>

      <div>
        <div className="relative mx-auto aspect-[4/3] w-full max-w-5xl overflow-hidden rounded-3xl focus-within:outline-3 focus-within:outline-offset-4 focus-within:outline-ring md:aspect-[16/9]">
          <div className="absolute inset-0">
            <Panel slot={before} label="Before" tone="before" />
          </div>
          <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${position}%)` }}>
            <Panel slot={after} label="After" tone="after" />
          </div>

          <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-card px-3 py-1 text-sm font-bold text-foreground">
            Before
          </span>
          <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-accent px-3 py-1 text-sm font-bold text-accent-foreground">
            After
          </span>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-card"
            style={{ left: `${position}%` }}
          >
            <span className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-card bg-accent text-accent-foreground shadow-lg">
              <ChevronsLeftRight className="size-5" />
            </span>
          </div>

          <label htmlFor="before-after-range" className="sr-only">
            Compare before and after. Slide to reveal more of the after photo.
          </label>
          <input
            id="before-after-range"
            type="range"
            min={0}
            max={100}
            step={1}
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
            aria-valuetext={`${100 - position}% after shown`}
            className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
          />
        </div>
      </div>
    </section>
  )
}
