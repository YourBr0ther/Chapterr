import { cn } from '@/lib/utils'
import { HTMLAttributes } from 'react'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
}

const variants = {
  default: 'bg-dark-700 text-dark-200',
  success: 'bg-green-500/20 text-green-400',
  warning: 'bg-yellow-500/20 text-yellow-400',
  danger: 'bg-red-500/20 text-red-400',
  info: 'bg-primary-500/20 text-primary-400',
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { variant: BadgeProps['variant']; label: string }> = {
    PENDING: { variant: 'warning', label: 'Pending' },
    APPROVED: { variant: 'info', label: 'Approved' },
    DOWNLOADING: { variant: 'info', label: 'Downloading' },
    AVAILABLE: { variant: 'success', label: 'Available' },
    DENIED: { variant: 'danger', label: 'Denied' },
    FAILED: { variant: 'danger', label: 'Failed' },
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return <Badge variant={config.variant}>{config.label}</Badge>
}

export function MediaTypeBadge({ mediaType }: { mediaType: string }) {
  const config = mediaType === 'AUDIOBOOK'
    ? { variant: 'info' as const, label: 'Audiobook' }
    : { variant: 'default' as const, label: 'Ebook' }

  return <Badge variant={config.variant}>{config.label}</Badge>
}
