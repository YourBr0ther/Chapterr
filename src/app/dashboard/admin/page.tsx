'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useAuth } from '@/lib/hooks/use-auth'
import { redirect } from 'next/navigation'
import toast from 'react-hot-toast'
import axios from 'axios'

interface SettingsForm {
  prowlarrUrl: string
  prowlarrApiKey: string
  downloadPath: string
  autoApprove: boolean
  maxRequestsPerUser: number
}

export default function AdminSettingsPage() {
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isTesting, setIsTesting] = useState(false)

  const { register, handleSubmit, reset, watch } = useForm<SettingsForm>({
    defaultValues: {
      prowlarrUrl: '',
      prowlarrApiKey: '',
      downloadPath: '',
      autoApprove: false,
      maxRequestsPerUser: 10,
    },
  })

  useEffect(() => {
    if (user && user.role !== 'ADMIN') {
      redirect('/dashboard')
    }

    const loadSettings = async () => {
      try {
        const response = await axios.get('/api/settings')
        reset({
          prowlarrUrl: response.data.prowlarrUrl || '',
          prowlarrApiKey: response.data.prowlarrApiKey || '',
          downloadPath: response.data.downloadPath || '',
          autoApprove: response.data.autoApprove || false,
          maxRequestsPerUser: response.data.maxRequestsPerUser || 10,
        })
      } catch (error) {
        console.error('Failed to load settings:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadSettings()
  }, [user, reset])

  const onSubmit = async (data: SettingsForm) => {
    setIsSaving(true)
    try {
      await axios.patch('/api/settings', data)
      toast.success('Settings saved')
    } catch (error) {
      toast.error('Failed to save settings')
    } finally {
      setIsSaving(false)
    }
  }

  const testProwlarr = async () => {
    setIsTesting(true)
    try {
      const response = await axios.get('/api/prowlarr/test')
      if (response.data.success) {
        toast.success('Prowlarr connection successful!')
      } else {
        toast.error(response.data.message || 'Connection failed')
      }
    } catch (error) {
      toast.error('Failed to connect to Prowlarr')
    } finally {
      setIsTesting(false)
    }
  }

  if (!user || user.role !== 'ADMIN') {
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
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Settings</h1>
        <p className="text-dark-400 mt-1">Configure Chapterr settings</p>
      </div>

      {/* Prowlarr Settings */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-white">Prowlarr Integration</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Prowlarr URL"
              placeholder="http://localhost:9696"
              {...register('prowlarrUrl')}
            />

            <Input
              label="API Key"
              type="password"
              placeholder="Enter your Prowlarr API key"
              {...register('prowlarrApiKey')}
            />

            <div className="flex gap-3">
              <Button type="button" variant="secondary" onClick={testProwlarr} loading={isTesting}>
                Test Connection
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Request Settings */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-white">Request Settings</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Download Path"
              placeholder="/downloads/books"
              {...register('downloadPath')}
            />

            <Input
              label="Max Requests Per User"
              type="number"
              min={1}
              max={100}
              {...register('maxRequestsPerUser', { valueAsNumber: true })}
            />

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="autoApprove"
                {...register('autoApprove')}
                className="rounded border-dark-600 bg-dark-800 text-primary-500 focus:ring-primary-500"
              />
              <label htmlFor="autoApprove" className="text-sm text-dark-300">
                Auto-approve all requests
              </label>
            </div>

            <div className="pt-4">
              <Button type="submit" loading={isSaving}>
                Save Settings
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
