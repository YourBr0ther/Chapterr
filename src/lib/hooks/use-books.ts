'use client'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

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

interface SearchResponse {
  books: BookSearchResult[]
  total: number
  page: number
  totalPages: number
}

export function useBookSearch(query: string, page: number = 1) {
  return useQuery({
    queryKey: ['books', 'search', query, page],
    queryFn: async () => {
      if (!query.trim()) {
        return { books: [], total: 0, page: 1, totalPages: 0 }
      }
      const response = await axios.get<SearchResponse>(
        `/api/books/search?q=${encodeURIComponent(query)}&page=${page}`
      )
      return response.data
    },
    enabled: query.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export function useTrendingBooks() {
  return useQuery({
    queryKey: ['books', 'trending'],
    queryFn: async () => {
      const response = await axios.get<SearchResponse>(
        '/api/books/search?trending=true&limit=12'
      )
      return response.data.books
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
  })
}

export function useBookDetails(id: string) {
  return useQuery({
    queryKey: ['books', id],
    queryFn: async () => {
      const response = await axios.get<BookSearchResult>(`/api/books/${id}`)
      return response.data
    },
    enabled: !!id,
  })
}
