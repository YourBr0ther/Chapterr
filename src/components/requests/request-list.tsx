'use client'

import { RequestCard } from './request-card'
import { Spinner } from '@/components/ui/spinner'

interface Request {
  id: string
  title: string
  author: string
  coverUrl: string | null
  mediaType: string
  status: string
  createdAt: string
  user: {
    id: string
    username: string
    displayName: string | null
    avatar: string | null
  }
}

interface RequestListProps {
  requests: Request[]
  isLoading?: boolean
  showUser?: boolean
  isAdmin?: boolean
  onDelete?: (id: string) => void
  onStatusChange?: (id: string, status: string) => void
}

export function RequestList({
  requests,
  isLoading,
  showUser = false,
  isAdmin = false,
  onDelete,
  onStatusChange,
}: RequestListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner />
      </div>
    )
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-dark-400">No requests found</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <RequestCard
          key={request.id}
          {...request}
          showUser={showUser}
          isAdmin={isAdmin}
          onDelete={onDelete ? () => onDelete(request.id) : undefined}
          onStatusChange={
            onStatusChange
              ? (status) => onStatusChange(request.id, status)
              : undefined
          }
        />
      ))}
    </div>
  )
}
