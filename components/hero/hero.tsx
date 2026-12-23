'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useRef, useState } from 'react'
import { useInView, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowDown, Hand, Phone } from 'lucide-react'
import { useSceneGate } from '@/hooks/use-scene-gate'
import { site } from '@/lib/site'
import { cn } from '@/lib/utils'
import { CleanupChecklist } from './cleanup-checklist'

const YardScene = dynamic(() => import('./yard-scene'), { ssr: false, loading: () => null })

function stageFor(progress: number) {
  if (progress > 0.93) return 3
  if (progress > 0.69) return 2
  if (progress > 0.35) return 1
  return 0
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const inView = useInView(sectionRef, { margin: '100px 0px' })
  const { capability, mode, fallBack } = useSceneGate()
  const [sceneReady, setSceneReady] = useState(false)
  const [sceneForced, setSceneForced] = useState(false)
  const [stage, setStage] = useState(0)

  useMotionValueEvent(scrollYProgress, 'change', (v) => setStage(stageFor(v)))

  const isStatic = !sceneForced && (capability === 'static' || mode === 'static')
  const showScene = mode === 'load' || sceneForced

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-labelledby="hero-title"
      className={cn('relative', capability === 'static' ? 'h-auto' : 'h-[210svh]')}
    >
      <div
        className={cn(
          'flex flex-col overflow-hidden md:grid md:grid-cols-[1.05fr_1fr] md:items-center',
          capability === 'static' ? 'min-h-[calc(100svh-4rem)]' : 'sticky top-0 h-svh',
        )}
      >
        <div className="relative z-10 flex flex-col gap-5 px-5 pt-8 md:gap-7 md:py-12 md:pl-12 lg:pl-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Lawn &middot; Trees &middot; Leaves &middot; Junk
          </p>
          <h1
            id="hero-title"
            className="text-balance font-heading text-5xl font-extrabold leading-none tracking-tight text-primary sm:text-6xl lg:text-8xl"
          >
            Your Yard,{' '}
            <span className="relative inline-block">
              Rescued
              <span aria-hidden="true" className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-accent md:h-3" />
            </span>
          </h1>
          <p className="max-w-md text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            Leaves, overgrowth, old junk &mdash; Neighborhood Hero clears it all and leaves your yard looking cared
            for.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href="#estimate"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-7 text-base font-bold text-accent-foreground transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Free Estimate
            </a>
            <a
              href={site.phoneHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-base font-bold text-primary-foreground transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Phone className="size-4" aria-hidden="true" />
              Call {site.phoneDisplay}
            </a>
          </div>
          <div className="hidden md:block">
            <CleanupChecklist stage={isStatic ? 3 : stage} />
          </div>
        </div>

        <div className="relative min-h-0 flex-1 md:h-full">
          <Image
            src="/images/hero-yard.png"
            alt="3D illustration of a red brick Texas ranch house with a live oak, concrete driveway and freshly mowed lawn"
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            aria-hidden={showScene && sceneReady}
            className={cn(
              'object-contain p-2 transition-opacity duration-700 md:p-8',
              showScene && sceneReady ? 'pointer-events-none opacity-0' : 'opacity-100',
            )}
          />
          {isStatic && !sceneForced && (
            <button
              type="button"
              onClick={() => setSceneForced(true)}
              className="absolute bottom-20 left-1/2 z-10 inline-flex min-h-11 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-card px-4 text-sm font-semibold text-foreground shadow-md ring-1 ring-border transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:bottom-24"
            >
              <Hand className="size-4 text-primary" aria-hidden="true" />
              Enable 3D rotation
            </button>
          )}
          {showScene && (
            <div
              className={cn(
                'absolute inset-0 transition-opacity duration-700',
                sceneReady ? 'z-10 opacity-100' : 'opacity-0',
              )}
            >
              <YardScene
                progress={scrollYProgress}
                active={inView}
                onReady={() => setSceneReady(true)}
                onFallback={() => {
                  setSceneReady(false)
                  setSceneForced(false)
                  fallBack()
                }}
              />
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center gap-3 px-4 md:bottom-8">
            <div className="md:hidden">
              <CleanupChecklist stage={isStatic ? 3 : stage} compact />
            </div>
            {!isStatic && (
              <p className="flex items-center gap-2 rounded-full bg-card/90 px-4 py-2 text-sm font-medium text-foreground shadow-sm">
                {showScene ? (
                  <Hand className="size-4 text-primary" aria-hidden="true" />
                ) : (
                  <ArrowDown className="size-4 text-primary" aria-hidden="true" />
                )}
                {showScene ? 'Drag to spin \u00b7 Scroll to clean up' : 'Scroll to clean up the yard'}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
