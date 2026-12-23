'use client'

import { useCallback, useEffect, useState } from 'react'

export type SceneCapability = 'unknown' | 'capable' | 'static'
export type SceneMode = 'waiting' | 'load' | 'static'

type NavigatorWithHints = Navigator & {
  deviceMemory?: number
  connection?: { saveData?: boolean; effectiveType?: string }
}

function detectCapability(): Exclude<SceneCapability, 'unknown'> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'static'

  const nav = navigator as NavigatorWithHints
  if (nav.connection?.saveData) return 'static'
  if (nav.connection?.effectiveType && /(^|-)2g$/.test(nav.connection.effectiveType)) return 'static'
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) return 'static'
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency < 4) return 'static'

  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    if (!gl) return 'static'
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    return 'static'
  }
  return 'capable'
}

/**
 * Decides whether the 3D hero should load. Weak devices, data-saver and
 * reduced-motion users get the static image. Capable devices defer the 3D
 * bundle: desktop loads it when the browser is idle, mobile waits for the
 * first interaction so it never competes with the initial render.
 */
export function useSceneGate() {
  const [capability, setCapability] = useState<SceneCapability>('unknown')
  const [mode, setMode] = useState<SceneMode>('waiting')

  useEffect(() => {
    const detected = detectCapability()
    setCapability(detected)
    if (detected === 'static') {
      setMode('static')
      return
    }

    let triggered = false
    const events = ['pointerdown', 'touchstart', 'scroll', 'keydown', 'wheel'] as const
    let idleHandle: number | undefined
    let timeoutHandle: number | undefined

    const cleanup = () => {
      events.forEach((name) => window.removeEventListener(name, trigger))
      if (idleHandle !== undefined) window.cancelIdleCallback?.(idleHandle)
      if (timeoutHandle !== undefined) window.clearTimeout(timeoutHandle)
    }

    function trigger() {
      if (triggered) return
      triggered = true
      cleanup()
      setMode('load')
    }

    events.forEach((name) => window.addEventListener(name, trigger, { passive: true }))

    const isDesktop = window.matchMedia('(min-width: 768px) and (pointer: fine)').matches
    if (isDesktop) {
      if (typeof window.requestIdleCallback === 'function') {
        idleHandle = window.requestIdleCallback(trigger, { timeout: 2500 })
      } else {
        timeoutHandle = globalThis.setTimeout(trigger, 1500) as unknown as number
      }
    }

    return cleanup
  }, [])

  const fallBack = useCallback(() => setMode('static'), [])

  return { capability, mode, fallBack }
}
