'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useRef, useState } from 'react'
import { useInView, useMotionValueEvent, useScroll } from 'framer-motion'
import { Hand, Phone } from 'lucide-react'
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
  // Only devices that never run the 3D start on the finished yard; otherwise the picture follows the scroll.
  const posterClean = isStatic && (capability === 'static' || stage >= 2)

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-labelledby="hero-title"
      className={cn('relative [--ring:var(--accent)] bg-primary text-primary-foreground', capability === 'static' ? 'h-auto' : 'h-[210svh]')}
    >
      <div
        className={cn(
          'flex flex-col overflow-hidden pb-[4.5rem] md:grid md:pb-0 md:grid-cols-[1.05fr_1fr] md:items-center',
          capability === 'static' ? 'min-h-[calc(100svh-4rem)]' : 'sticky top-16 h-[calc(100svh-4rem)]',
        )}
      >
        <div className="relative z-10 flex flex-col gap-4 px-5 pt-6 md:gap-7 md:py-12 md:pl-12 lg:pl-20">
          <h1
            id="hero-title"
            className="text-balance font-heading text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl lg:text-8xl"
          >
            Your Yard,{' '}
            <span className="block">Rescued</span>
          </h1>
          <ul className="flex flex-wrap gap-x-2 text-sm font-bold md:gap-x-3 md:text-lg">
            {[site.region, 'Open 24/7', 'Free estimates'].map((fact, i) => (
              <li key={fact} className="flex gap-x-2 md:gap-x-3">
                {i > 0 && <span aria-hidden="true">&middot;</span>}
                <span>
                  {i === 0 && <span className="hidden md:inline">Serving </span>}
                  {fact}
                </span>
              </li>
            ))}
          </ul>
          <p className="max-w-md text-pretty text-base leading-relaxed text-primary-muted md:text-lg">
            Leaves, overgrowth, old junk &mdash; Neighborhood Hero clears it all and leaves your yard looking cared
            for.
          </p>
          <div className="hidden gap-3 md:flex md:flex-wrap">
            <a
              href="#estimate"
              className="inline-flex min-h-14 items-center justify-center rounded-button bg-accent px-8 text-lg font-bold text-accent-foreground transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
            >
              Free Estimate
            </a>
            <a
              href={site.phoneHref}
              className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-button px-6 text-lg font-bold tabular-nums ring-2 ring-inset ring-primary-foreground/35 transition-shadow hover:ring-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
            >
              <Phone className="size-4" aria-hidden="true" />
              Call {site.phoneDisplay}
            </a>
          </div>
          <CleanupChecklist stage={capability === 'static' && isStatic ? 3 : stage} />
        </div>

        <div className="relative min-h-0 flex-1 md:h-full">
          {/* Leaves room for the 3D button on phones so it never covers the island. */}
          <div className={cn('absolute inset-x-0 top-0 md:bottom-0', isStatic ? 'bottom-12' : 'bottom-0')}>
            <Image
              src={posterClean ? '/images/yard-clean.webp' : '/images/yard-messy.webp'}
              alt="3D illustration of a red brick ranch house with a live oak, a driveway and a front lawn"
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              aria-hidden={showScene && sceneReady}
              className={cn(
                'object-contain transition-opacity duration-500',
                showScene && sceneReady ? 'pointer-events-none opacity-0' : 'opacity-100',
              )}
            />
            {showScene && (
              <div
                className={cn(
                  'absolute inset-0 transition-opacity duration-500',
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
          </div>
          {isStatic && !sceneForced && (
            <button
              type="button"
              onClick={() => setSceneForced(true)}
              className="absolute bottom-2 left-1/2 z-20 inline-flex min-h-11 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-button px-4 text-sm font-semibold ring-2 ring-inset ring-primary-foreground/35 transition-shadow hover:ring-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
            >
              <Hand className="size-4" aria-hidden="true" />
              Enable 3D rotation
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
