'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/hooks/use-auth'
import { Avatar } from '@/components/ui/avatar'
import toast from 'react-hot-toast'
import axios from 'axios'

interface ProfileForm {
  displayName: string
  email: string
  currentPassword: string
  newPassword: string
}

export default function SettingsPage() {
  const { user, setUser } = useAuth()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, reset } = useForm<ProfileForm>({
    defaultValues: {
      displayName: user?.displayName || '',
      email: user?.email || '',
      currentPassword: '',
      newPassword: '',
    },
  })

  const onSubmit = async (data: ProfileForm) => {
    if (!user) return

    setIsLoading(true)
    try {
      const updateData: Record<string, string> = {}

      if (data.displayName !== user.displayName) {
        updateData.displayName = data.displayName
      }

      if (data.email !== user.email) {
        updateData.email = data.email
      }

      if (data.newPassword) {
        updateData.currentPassword = data.currentPassword
        updateData.newPassword = data.newPassword
      }

      if (Object.keys(updateData).length === 0) {
        toast.error('No changes to save')
        return
      }

      const response = await axios.patch(`/api/users/${user.id}`, updateData)
      setUser(response.data)
      toast.success('Profile updated')
      reset({
        ...data,
        currentPassword: '',
        newPassword: '',
      })
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.error || 'Failed to update profile')
      } else {
        toast.error('Failed to update profile')
      }
    } finally {
      setIsLoading(false)
    }
  }

  if (!user) return null

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-dark-400 mt-1">Manage your account settings</p>
      </div>

      {/* Profile Section */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-white">Profile</h2>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <Avatar
              src={user.avatar}
              name={user.displayName || user.username}
              size="lg"
            />
            <div>
              <p className="font-medium text-white">{user.displayName || user.username}</p>
              <p className="text-dark-400 text-sm">@{user.username}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Display Name"
              {...register('displayName')}
            />

            <Input
              label="Email"
              type="email"
              {...register('email')}
            />

            <div className="pt-4 border-t border-dark-700">
              <h3 className="text-sm font-medium text-white mb-4">Change Password</h3>

              <div className="space-y-4">
                <Input
                  label="Current Password"
                  type="password"
                  {...register('currentPassword')}
                />

                <Input
                  label="New Password"
                  type="password"
                  {...register('newPassword')}
                />
              </div>
            </div>

            <div className="pt-4">
              <Button type="submit" loading={isLoading}>
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Account Info */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-white">Account Info</h2>
        </CardHeader>
        <CardContent>
          <dl className="space-y-4">
            <div>
              <dt className="text-sm text-dark-400">Role</dt>
              <dd className="text-white capitalize">{user.role.toLowerCase()}</dd>
            </div>
            <div>
              <dt className="text-sm text-dark-400">Username</dt>
              <dd className="text-white">{user.username}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}
