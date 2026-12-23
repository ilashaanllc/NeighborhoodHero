'use client'

import type { ReactNode } from 'react'
import type { ServiceId } from '@/lib/site'

export const SELECT_SERVICE_EVENT = 'estimate:select-service'

/** Jumps to the estimate form with this service already picked. */
export function ServiceLink({ id, className, children }: { id: ServiceId; className?: string; children: ReactNode }) {
  return (
    <a
      href="#estimate"
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent<ServiceId>(SELECT_SERVICE_EVENT, { detail: id }))}
    >
      {children}
    </a>
  )
}
