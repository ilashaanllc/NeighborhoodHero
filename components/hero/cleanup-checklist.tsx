import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const steps = ['Leaves raked', 'Junk hauled', 'Tree trimmed']

export function CleanupChecklist({ stage }: { stage: number }) {
  return (
    <ul aria-label="Yard cleanup progress" className="flex flex-wrap gap-x-3 gap-y-2 md:gap-x-6">
      {steps.map((label, i) => {
        const done = stage > i
        return (
          <li
            key={label}
            className={cn(
              'flex items-center gap-1 text-[0.8125rem] font-semibold transition-colors duration-300 md:gap-1.5 md:text-base',
              done ? 'text-primary-foreground' : 'text-primary-muted',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'flex size-4 items-center justify-center rounded-full md:size-5 border transition-colors',
                done ? 'border-accent bg-accent text-accent-foreground' : 'border-primary-muted',
              )}
            >
              {done && <Check className="size-3" strokeWidth={3} />}
            </span>
            {label}
            <span className="sr-only">{done ? '(done)' : '(pending)'}</span>
          </li>
        )
      })}
    </ul>
  )
}
