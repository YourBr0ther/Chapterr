import { NextRequest, NextResponse } from 'next/server'
import { searchBooks, searchBooksByISBN, getTrendingBooks } from '@/lib/open-library'
import { getSession } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')
    const isbn = searchParams.get('isbn')
    const trending = searchParams.get('trending')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    // Handle trending books
    if (trending === 'true') {
      const books = await getTrendingBooks(limit)
      return NextResponse.json({
        books,
        total: books.length,
        page: 1,
        totalPages: 1,
      })
    }

    // Handle ISBN search
    if (isbn) {
      const book = await searchBooksByISBN(isbn)
      if (book) {
        return NextResponse.json({
          books: [book],
          total: 1,
          page: 1,
          totalPages: 1,
        })
      }
      return NextResponse.json({
        books: [],
        total: 0,
        page: 1,
        totalPages: 0,
      })
    }

    // Handle general search
    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      )
    }

    const results = await searchBooks(query, page, limit)
    return NextResponse.json(results)
  } catch (error) {
    console.error('Book search error:', error)
    return NextResponse.json(
      { error: 'Failed to search books' },
      { status: 500 }
    )
  }
}
