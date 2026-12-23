'use client'

import { m, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, Leaf, Shovel, Sprout, TreeDeciduous, Truck, type LucideIcon } from 'lucide-react'
import type { PointerEvent } from 'react'
import { services, type ServiceId } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Reveal } from './motion'

const icons: Record<ServiceId, LucideIcon> = {
  'lawn-care': Sprout,
  'tree-trimming': TreeDeciduous,
  'leaf-cleanup': Leaf,
  'junk-removal': Truck,
  'yard-cleanup': Shovel,
}

const spans = ['lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-3', 'lg:col-span-3']

function TiltCard({ id, name, description }: { id: ServiceId; name: string; description: string }) {
  const reduceMotion = useReducedMotion()
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)
  const springConfig = { stiffness: 220, damping: 20 }
  const rotateX = useSpring(useTransform(y, [0, 1], [9, -9]), springConfig)
  const rotateY = useSpring(useTransform(x, [0, 1], [-11, 11]), springConfig)
  const glareX = useTransform(x, [0, 1], ['0%', '100%'])
  const glareY = useTransform(y, [0, 1], ['0%', '100%'])
  const Icon = icons[id]

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    if (reduceMotion || e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - rect.left) / rect.width)
    y.set((e.clientY - rect.top) / rect.height)
  }

  function reset() {
    x.set(0.5)
    y.set(0.5)
  }

  return (
    <div className="h-full [perspective:900px]" onPointerMove={handleMove} onPointerLeave={reset}>
      <m.article
        style={reduceMotion ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="group relative flex h-full flex-col gap-4 overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-xl md:p-8"
      >
        <m.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: 'radial-gradient(circle at var(--gx) var(--gy), rgb(232 119 46 / 0.14), transparent 55%)',
            ['--gx' as string]: glareX,
            ['--gy' as string]: glareY,
          }}
        />
        <span
          className="flex size-14 items-center justify-center rounded-2xl bg-primary text-accent [transform:translateZ(40px)]"
          aria-hidden="true"
        >
          <Icon className="size-7" strokeWidth={2.2} />
        </span>
        <h3 className="font-heading text-2xl font-extrabold tracking-tight text-primary [transform:translateZ(30px)]">
          {name}
        </h3>
        <p className="leading-relaxed text-muted-foreground [transform:translateZ(20px)]">{description}</p>
        <a
          href="#estimate"
          className="mt-auto inline-flex min-h-11 items-center gap-2 self-start font-bold text-primary underline-offset-4 hover:underline [transform:translateZ(25px)]"
        >
          Get a free estimate
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          <span className="sr-only">for {name.toLowerCase()}</span>
        </a>
      </m.article>
    </div>
  )
}

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="px-5 py-20 md:px-12 md:py-28 lg:px-20">
      <Reveal className="mb-12 flex max-w-2xl flex-col gap-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">What we handle</p>
        <h2 id="services-title" className="text-balance font-heading text-4xl font-extrabold tracking-tight text-primary md:text-6xl">
          One crew for the whole yard
        </h2>
        <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
          From weekly mowing to the overgrown corner nobody wants to deal with.
        </p>
      </Reveal>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
        {services.map((service, i) => (
          <li key={service.id} className={cn(spans[i], i === 4 && 'sm:col-span-2 lg:col-span-3')}>
            <Reveal delay={i * 0.06} className="h-full">
              <TiltCard {...service} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
