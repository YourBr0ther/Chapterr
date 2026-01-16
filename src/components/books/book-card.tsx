'use client'

import Image from 'next/image'
import { BookOpenIcon } from '@heroicons/react/24/outline'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface BookCardProps {
  id: string
  title: string
  author: string
  coverUrl: string | null
  publishedYear: number | null
  onClick?: () => void
  className?: string
}

export function BookCard({
  title,
  author,
  coverUrl,
  publishedYear,
  onClick,
  className,
}: BookCardProps) {
  return (
    <Card
      hover
      className={cn(
        'group cursor-pointer overflow-hidden',
        className
      )}
      onClick={onClick}
    >
      <div className="relative aspect-[2/3] bg-dark-700 overflow-hidden">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-dark-700 to-dark-800">
            <BookOpenIcon className="h-16 w-16 text-dark-500" />
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <p className="text-white font-medium text-sm">View Details</p>
          </div>
        </div>
      </div>

      <div className="p-3">
        <h3 className="font-semibold text-white truncate text-sm">{title}</h3>
        <p className="text-dark-400 text-xs truncate mt-1">{author}</p>
        {publishedYear && (
          <p className="text-dark-500 text-xs mt-1">{publishedYear}</p>
        )}
      </div>
    </Card>
  )
}
