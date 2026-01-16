'use client'

import { useState } from 'react'
import { BookCard } from '@/components/books/book-card'
import { BookGrid } from '@/components/books/book-grid'
import { BookDetailModal } from '@/components/books/book-detail-modal'
import { Spinner } from '@/components/ui/spinner'
import { useTrendingBooks } from '@/lib/hooks/use-books'
import { useRequests } from '@/lib/hooks/use-requests'
import { RequestCard } from '@/components/requests/request-card'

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

export default function DashboardPage() {
  const [selectedBook, setSelectedBook] = useState<BookSearchResult | null>(null)
  const { data: trendingBooks, isLoading: booksLoading } = useTrendingBooks()
  const { data: recentRequests, isLoading: requestsLoading } = useRequests({ page: 1 })

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold text-white">Discover</h1>
        <p className="text-dark-400 mt-1">
          Find your next great read or listen
        </p>
      </div>

      {/* Trending Books */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4">Popular Books</h2>
        {booksLoading ? (
          <div className="flex items-center justify-center py-12">
            <Spinner />
          </div>
        ) : trendingBooks && trendingBooks.length > 0 ? (
          <BookGrid>
            {trendingBooks.map((book) => (
              <BookCard
                key={book.id}
                {...book}
                onClick={() => setSelectedBook(book)}
              />
            ))}
          </BookGrid>
        ) : (
          <div className="text-center py-12 text-dark-400">
            <p>No books found. Try searching for something!</p>
          </div>
        )}
      </section>

      {/* Recent Requests */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4">Your Recent Requests</h2>
        {requestsLoading ? (
          <div className="flex items-center justify-center py-8">
            <Spinner />
          </div>
        ) : recentRequests && recentRequests.requests.length > 0 ? (
          <div className="space-y-4">
            {recentRequests.requests.slice(0, 5).map((request) => (
              <RequestCard key={request.id} {...request} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-dark-400 bg-dark-800/50 rounded-xl border border-dark-700">
            <p>No requests yet. Search for a book to get started!</p>
          </div>
        )}
      </section>

      {/* Book Detail Modal */}
      <BookDetailModal
        book={selectedBook}
        isOpen={!!selectedBook}
        onClose={() => setSelectedBook(null)}
      />
    </div>
  )
}
