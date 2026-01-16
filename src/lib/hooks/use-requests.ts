'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

interface RequestInput {
  bookId: string
  title: string
  author: string
  coverUrl: string | null
  description: string | null
  isbn: string | null
  publishedYear: number | null
  mediaType: 'EBOOK' | 'AUDIOBOOK'
}

interface Request {
  id: string
  bookId: string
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

interface RequestsResponse {
  requests: Request[]
  total: number
  page: number
  totalPages: number
}

export function useRequests(params?: {
  status?: string
  mediaType?: string
  page?: number
  all?: boolean
}) {
  return useQuery({
    queryKey: ['requests', params],
    queryFn: async () => {
      const searchParams = new URLSearchParams()
      if (params?.status) searchParams.set('status', params.status)
      if (params?.mediaType) searchParams.set('mediaType', params.mediaType)
      if (params?.page) searchParams.set('page', params.page.toString())
      if (params?.all) searchParams.set('all', 'true')

      const response = await axios.get<RequestsResponse>(
        `/api/requests?${searchParams.toString()}`
      )
      return response.data
    },
  })
}

export function useCreateRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: RequestInput) => {
      const response = await axios.post('/api/requests', data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] })
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.error || 'Failed to create request')
      }
      throw error
    },
  })
}

export function useUpdateRequestStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await axios.patch(`/api/requests/${id}`, { status })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] })
    },
  })
}

export function useDeleteRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await axios.delete(`/api/requests/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] })
    },
  })
}
