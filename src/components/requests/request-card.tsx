'use client'

import Image from 'next/image'
import { BookOpenIcon, TrashIcon } from '@heroicons/react/24/outline'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StatusBadge, MediaTypeBadge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { formatDate } from '@/lib/utils'

interface RequestCardProps {
  id: string
  title: string
  author: string
  coverUrl: string | null
  mediaType: string
  status: string
  createdAt: string
  user?: {
    username: string
    displayName: string | null
    avatar: string | null
  }
  showUser?: boolean
  onDelete?: () => void
  onStatusChange?: (status: string) => void
  isAdmin?: boolean
}

export function RequestCard({
  title,
  author,
  coverUrl,
  mediaType,
  status,
  createdAt,
  user,
  showUser = false,
  onDelete,
  onStatusChange,
  isAdmin = false,
}: RequestCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="flex">
        {/* Cover */}
        <div className="relative w-20 h-28 flex-shrink-0 bg-dark-700">
          {coverUrl ? (
            <Image
              src={coverUrl}
              alt={title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <BookOpenIcon className="h-8 w-8 text-dark-500" />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 p-4 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="font-semibold text-white truncate">{title}</h3>
              <p className="text-dark-400 text-sm truncate">{author}</p>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <MediaTypeBadge mediaType={mediaType} />
              <StatusBadge status={status} />
            </div>
          </div>

          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-3">
              {showUser && user && (
                <div className="flex items-center gap-2">
                  <Avatar
                    src={user.avatar}
                    name={user.displayName || user.username}
                    size="sm"
                  />
                  <span className="text-dark-400 text-sm">
                    {user.displayName || user.username}
                  </span>
                </div>
              )}
              <span className="text-dark-500 text-xs">{formatDate(createdAt)}</span>
            </div>

            <div className="flex items-center gap-2">
              {isAdmin && onStatusChange && status === 'PENDING' && (
                <>
                  <Button
                    size="sm"
                    onClick={() => onStatusChange('APPROVED')}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => onStatusChange('DENIED')}
                  >
                    Deny
                  </Button>
                </>
              )}

              {status === 'PENDING' && onDelete && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onDelete}
                  className="text-red-400 hover:text-red-300"
                >
                  <TrashIcon className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
