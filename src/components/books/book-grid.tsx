import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface BookGridProps {
  children: ReactNode
  className?: string
}

export function BookGrid({ children, className }: BookGridProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4',
        className
      )}
    >
      {children}
    </div>
  )
}
