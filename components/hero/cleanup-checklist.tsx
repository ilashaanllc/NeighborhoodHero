import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const steps = ['Leaves raked', 'Junk hauled', 'Tree trimmed']

export function CleanupChecklist({ stage, compact = false }: { stage: number; compact?: boolean }) {
  return (
    <ul
      aria-label="Yard cleanup progress"
      className={cn('flex flex-wrap gap-2', compact ? 'justify-center' : 'gap-3')}
    >
      {steps.map((label, i) => {
        const done = stage > i
        return (
          <li
            key={label}
            className={cn(
              'flex items-center gap-2 rounded-full border font-semibold transition-colors duration-300',
              compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm',
              done
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card/90 text-muted-foreground',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'flex size-4 items-center justify-center rounded-full transition-colors',
                done ? 'bg-accent text-accent-foreground' : 'border border-input',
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
