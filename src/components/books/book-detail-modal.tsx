'use client'

import { useState } from 'react'
import Image from 'next/image'
import { BookOpenIcon, SpeakerWaveIcon } from '@heroicons/react/24/outline'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCreateRequest } from '@/lib/hooks/use-requests'
import toast from 'react-hot-toast'

interface BookSearchResult {
  id: string
  title: string
  author: string
  coverUrl: string | null
  publishedYear: number | null
  isbn: string | null
  description: string | null
  subjects: string[]
}

interface BookDetailModalProps {
  book: BookSearchResult | null
  isOpen: boolean
  onClose: () => void
}

export function BookDetailModal({ book, isOpen, onClose }: BookDetailModalProps) {
  const [requestingType, setRequestingType] = useState<'EBOOK' | 'AUDIOBOOK' | null>(null)
  const createRequest = useCreateRequest()

  if (!book) return null

  const handleRequest = async (mediaType: 'EBOOK' | 'AUDIOBOOK') => {
    setRequestingType(mediaType)
    try {
      await createRequest.mutateAsync({
        bookId: book.id,
        title: book.title,
        author: book.author,
        coverUrl: book.coverUrl,
        description: book.description,
        isbn: book.isbn,
        publishedYear: book.publishedYear,
        mediaType,
      })
      toast.success(`${mediaType === 'EBOOK' ? 'Ebook' : 'Audiobook'} request submitted!`)
      onClose()
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message)
      } else {
        toast.error('Failed to submit request')
      }
    } finally {
      setRequestingType(null)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={book.title} size="lg">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Cover */}
        <div className="flex-shrink-0 mx-auto md:mx-0">
          <div className="relative w-48 h-72 rounded-lg overflow-hidden bg-dark-700">
            {book.coverUrl ? (
              <Image
                src={book.coverUrl.replace('-M.jpg', '-L.jpg')}
                alt={book.title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-dark-700 to-dark-800">
                <BookOpenIcon className="h-20 w-20 text-dark-500" />
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold text-white">{book.title}</h2>
          <p className="text-dark-300 mt-1">{book.author}</p>

          {book.publishedYear && (
            <p className="text-dark-400 text-sm mt-2">
              Published: {book.publishedYear}
            </p>
          )}

          {book.isbn && (
            <p className="text-dark-400 text-sm">ISBN: {book.isbn}</p>
          )}

          {book.description && (
            <p className="text-dark-300 text-sm mt-4 line-clamp-4">
              {book.description}
            </p>
          )}

          {book.subjects.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {book.subjects.slice(0, 5).map((subject) => (
                <Badge key={subject} variant="default">
                  {subject}
                </Badge>
              ))}
            </div>
          )}

          {/* Request buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <Button
              onClick={() => handleRequest('EBOOK')}
              loading={requestingType === 'EBOOK'}
              disabled={requestingType !== null}
              className="flex-1"
            >
              <BookOpenIcon className="h-5 w-5 mr-2" />
              Request Ebook
            </Button>
            <Button
              onClick={() => handleRequest('AUDIOBOOK')}
              loading={requestingType === 'AUDIOBOOK'}
              disabled={requestingType !== null}
              variant="secondary"
              className="flex-1"
            >
              <SpeakerWaveIcon className="h-5 w-5 mr-2" />
              Request Audiobook
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
