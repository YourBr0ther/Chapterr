'use client'

import { useState } from 'react'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { BookCard } from '@/components/books/book-card'
import { BookGrid } from '@/components/books/book-grid'
import { BookDetailModal } from '@/components/books/book-detail-modal'
import { Spinner } from '@/components/ui/spinner'
import { useBookSearch } from '@/lib/hooks/use-books'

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

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [selectedBook, setSelectedBook] = useState<BookSearchResult | null>(null)

  const { data, isLoading, isFetching } = useBookSearch(searchQuery, page)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchQuery(query)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Search</h1>
        <p className="text-dark-400 mt-1">Find ebooks and audiobooks to request</p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="flex gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search by title, author, or ISBN..."
            icon={<MagnifyingGlassIcon className="h-5 w-5" />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Button type="submit" loading={isLoading}>
          Search
        </Button>
      </form>

      {/* Results */}
      {searchQuery && (
        <div>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner />
            </div>
          ) : data && data.books.length > 0 ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <p className="text-dark-400 text-sm">
                  Found {data.total.toLocaleString()} results for "{searchQuery}"
                </p>
                {isFetching && <Spinner size="sm" />}
              </div>

              <BookGrid>
                {data.books.map((book) => (
                  <BookCard
                    key={book.id}
                    {...book}
                    onClick={() => setSelectedBook(book)}
                  />
                ))}
              </BookGrid>

              {/* Pagination */}
              {data.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <span className="text-dark-400 px-4">
                    Page {page} of {data.totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page >= data.totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-dark-400">No results found for "{searchQuery}"</p>
              <p className="text-dark-500 text-sm mt-2">
                Try a different search term
              </p>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!searchQuery && (
        <div className="text-center py-16">
          <MagnifyingGlassIcon className="h-16 w-16 mx-auto text-dark-600" />
          <h3 className="text-lg font-medium text-white mt-4">Search for books</h3>
          <p className="text-dark-400 mt-2 max-w-md mx-auto">
            Enter a book title, author name, or ISBN to find ebooks and audiobooks to request
          </p>
        </div>
      )}

      {/* Book Detail Modal */}
      <BookDetailModal
        book={selectedBook}
        isOpen={!!selectedBook}
        onClose={() => setSelectedBook(null)}
      />
    </div>
  )
}
