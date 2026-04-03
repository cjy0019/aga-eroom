import * as React from 'react'
import { cn } from '@/lib/utils'

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number
  max?: number
}

function Progress({ className, value, max = 100, ...props }: ProgressProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div
      className={cn('h-2 w-full overflow-hidden rounded-full bg-gray-100', className)}
      {...props}
    >
      <div
        className="h-full bg-rose-400 transition-all duration-500 rounded-full"
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

export { Progress }
