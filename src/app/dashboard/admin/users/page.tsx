'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Spinner } from '@/components/ui/spinner'
import { TrashIcon } from '@heroicons/react/24/outline'
import { useAuth } from '@/lib/hooks/use-auth'
import { formatDate } from '@/lib/utils'
import { redirect } from 'next/navigation'
import toast from 'react-hot-toast'
import axios from 'axios'

interface User {
  id: string
  email: string
  username: string
  displayName: string | null
  avatar: string | null
  role: string
  createdAt: string
  requestCount: number
}

export default function UsersPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (currentUser && currentUser.role !== 'ADMIN') {
      redirect('/dashboard')
    }

    const loadUsers = async () => {
      try {
        const response = await axios.get('/api/users')
        setUsers(response.data.users)
      } catch (error) {
        toast.error('Failed to load users')
      } finally {
        setIsLoading(false)
      }
    }

    loadUsers()
  }, [currentUser])

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return

    try {
      await axios.delete(`/api/users/${id}`)
      setUsers(users.filter((u) => u.id !== id))
      toast.success('User deleted')
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.error || 'Failed to delete user')
      } else {
        toast.error('Failed to delete user')
      }
    }
  }

  if (!currentUser || currentUser.role !== 'ADMIN') {
    return null
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <p className="text-dark-400 mt-1">Manage registered users</p>
      </div>

      <div className="space-y-4">
        {users.map((user) => (
          <Card key={user.id}>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar
                    src={user.avatar}
                    name={user.displayName || user.username}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-white">
                        {user.displayName || user.username}
                      </p>
                      <Badge variant={user.role === 'ADMIN' ? 'info' : 'default'}>
                        {user.role}
                      </Badge>
                    </div>
                    <p className="text-dark-400 text-sm">@{user.username}</p>
                    <p className="text-dark-500 text-xs">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-white font-medium">{user.requestCount}</p>
                    <p className="text-dark-400 text-xs">Requests</p>
                  </div>
                  <div className="text-right">
                    <p className="text-dark-400 text-sm">
                      Joined {formatDate(user.createdAt)}
                    </p>
                  </div>
                  {user.id !== currentUser.id && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(user.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
