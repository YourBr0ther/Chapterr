'use client'

import { useState } from 'react'
import { Tab } from '@headlessui/react'
import { RequestList } from '@/components/requests/request-list'
import { useRequests, useDeleteRequest, useUpdateRequestStatus } from '@/lib/hooks/use-requests'
import { useAuth } from '@/lib/hooks/use-auth'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const tabs = [
  { name: 'All', status: undefined },
  { name: 'Pending', status: 'PENDING' },
  { name: 'Approved', status: 'APPROVED' },
  { name: 'Available', status: 'AVAILABLE' },
  { name: 'Denied', status: 'DENIED' },
]

export default function RequestsPage() {
  const [selectedTab, setSelectedTab] = useState(0)
  const [viewAll, setViewAll] = useState(false)
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  const { data, isLoading } = useRequests({
    status: tabs[selectedTab].status,
    all: viewAll && isAdmin,
  })

  const deleteRequest = useDeleteRequest()
  const updateStatus = useUpdateRequestStatus()

  const handleDelete = async (id: string) => {
    try {
      await deleteRequest.mutateAsync(id)
      toast.success('Request deleted')
    } catch {
      toast.error('Failed to delete request')
    }
  }

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateStatus.mutateAsync({ id, status })
      toast.success(`Request ${status.toLowerCase()}`)
    } catch {
      toast.error('Failed to update request')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Requests</h1>
          <p className="text-dark-400 mt-1">Manage your book requests</p>
        </div>

        {isAdmin && (
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={viewAll}
              onChange={(e) => setViewAll(e.target.checked)}
              className="rounded border-dark-600 bg-dark-800 text-primary-500 focus:ring-primary-500"
            />
            <span className="text-sm text-dark-300">View all users</span>
          </label>
        )}
      </div>

      {/* Tabs */}
      <Tab.Group selectedIndex={selectedTab} onChange={setSelectedTab}>
        <Tab.List className="flex gap-1 bg-dark-800 p-1 rounded-lg">
          {tabs.map((tab) => (
            <Tab
              key={tab.name}
              className={({ selected }) =>
                cn(
                  'flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors',
                  selected
                    ? 'bg-dark-700 text-white'
                    : 'text-dark-400 hover:text-white'
                )
              }
            >
              {tab.name}
            </Tab>
          ))}
        </Tab.List>

        <Tab.Panels>
          {tabs.map((tab, idx) => (
            <Tab.Panel key={tab.name}>
              <RequestList
                requests={data?.requests || []}
                isLoading={isLoading}
                showUser={viewAll && isAdmin}
                isAdmin={isAdmin}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />

              {data && data.totalPages > 1 && (
                <div className="mt-4 text-center text-dark-400 text-sm">
                  Showing {data.requests.length} of {data.total} requests
                </div>
              )}
            </Tab.Panel>
          ))}
        </Tab.Panels>
      </Tab.Group>
    </div>
  )
}
