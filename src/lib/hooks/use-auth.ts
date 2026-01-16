'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'

interface User {
  id: string
  email: string
  username: string
  displayName: string | null
  avatar: string | null
  role: 'USER' | 'ADMIN'
}

interface AuthState {
  user: User | null
  isLoading: boolean
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  login: (email: string, password: string) => Promise<void>
  register: (email: string, username: string, password: string, confirmPassword: string) => Promise<void>
  logout: () => Promise<void>
  checkAuth: () => Promise<void>
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: true,

      setUser: (user) => set({ user }),
      setLoading: (isLoading) => set({ isLoading }),

      login: async (email, password) => {
        const response = await axios.post('/api/auth/login', { email, password })
        set({ user: response.data.user })
      },

      register: async (email, username, password, confirmPassword) => {
        const response = await axios.post('/api/auth/register', {
          email,
          username,
          password,
          confirmPassword,
        })
        set({ user: response.data.user })
      },

      logout: async () => {
        await axios.post('/api/auth/logout')
        set({ user: null })
      },

      checkAuth: async () => {
        try {
          set({ isLoading: true })
          const response = await axios.get('/api/auth/me')
          set({ user: response.data.user, isLoading: false })
        } catch {
          set({ user: null, isLoading: false })
        }
      },
    }),
    {
      name: 'chapterr-auth',
      partialize: (state) => ({ user: state.user }),
    }
  )
)

// Auth provider hook for checking auth on mount
export function useAuthCheck() {
  const { checkAuth, isLoading } = useAuth()

  // Check auth on mount
  if (typeof window !== 'undefined' && isLoading) {
    checkAuth()
  }

  return { isLoading }
}
