'use client'

import { Fragment } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Menu, Transition } from '@headlessui/react'
import {
  MagnifyingGlassIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
} from '@heroicons/react/24/outline'
import { Avatar } from '@/components/ui/avatar'
import { useAuth } from '@/lib/hooks/use-auth'
import { cn } from '@/lib/utils'

interface HeaderProps {
  onMenuClick?: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter()
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    router.push('/auth/login')
  }

  return (
    <header className="sticky top-0 z-40 bg-dark-900/80 backdrop-blur-md border-b border-dark-800">
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 text-dark-400 hover:text-white transition-colors"
          >
            <Bars3Icon className="h-6 w-6" />
          </button>
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="h-8 w-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            <span className="text-xl font-bold text-white hidden sm:block">Chapterr</span>
          </Link>
        </div>

        <div className="flex-1 max-w-xl mx-4 hidden md:block">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-dark-400" />
            <input
              type="text"
              placeholder="Search for books..."
              className="w-full bg-dark-800 border border-dark-700 rounded-lg pl-10 pr-4 py-2 text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              onFocus={() => router.push('/dashboard/search')}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/search"
            className="md:hidden p-2 text-dark-400 hover:text-white transition-colors"
          >
            <MagnifyingGlassIcon className="h-6 w-6" />
          </Link>

          <Menu as="div" className="relative">
            <Menu.Button className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-dark-800 transition-colors">
              <Avatar
                src={user?.avatar}
                name={user?.displayName || user?.username || 'User'}
                size="sm"
              />
              <span className="text-sm font-medium text-white hidden sm:block">
                {user?.displayName || user?.username}
              </span>
            </Menu.Button>

            <Transition
              as={Fragment}
              enter="transition ease-out duration-100"
              enterFrom="transform opacity-0 scale-95"
              enterTo="transform opacity-100 scale-100"
              leave="transition ease-in duration-75"
              leaveFrom="transform opacity-100 scale-100"
              leaveTo="transform opacity-0 scale-95"
            >
              <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl bg-dark-800 border border-dark-700 shadow-lg focus:outline-none overflow-hidden">
                <div className="px-4 py-3 border-b border-dark-700">
                  <p className="text-sm font-medium text-white">{user?.displayName || user?.username}</p>
                  <p className="text-xs text-dark-400">{user?.email}</p>
                </div>

                <div className="py-1">
                  <Menu.Item>
                    {({ active }) => (
                      <Link
                        href="/dashboard/settings"
                        className={cn(
                          'flex items-center gap-2 px-4 py-2 text-sm',
                          active ? 'bg-dark-700 text-white' : 'text-dark-300'
                        )}
                      >
                        <UserCircleIcon className="h-5 w-5" />
                        Profile
                      </Link>
                    )}
                  </Menu.Item>

                  {user?.role === 'ADMIN' && (
                    <Menu.Item>
                      {({ active }) => (
                        <Link
                          href="/dashboard/admin"
                          className={cn(
                            'flex items-center gap-2 px-4 py-2 text-sm',
                            active ? 'bg-dark-700 text-white' : 'text-dark-300'
                          )}
                        >
                          <Cog6ToothIcon className="h-5 w-5" />
                          Admin Settings
                        </Link>
                      )}
                    </Menu.Item>
                  )}
                </div>

                <div className="py-1 border-t border-dark-700">
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={handleLogout}
                        className={cn(
                          'flex items-center gap-2 px-4 py-2 text-sm w-full',
                          active ? 'bg-dark-700 text-white' : 'text-dark-300'
                        )}
                      >
                        <ArrowRightOnRectangleIcon className="h-5 w-5" />
                        Sign out
                      </button>
                    )}
                  </Menu.Item>
                </div>
              </Menu.Items>
            </Transition>
          </Menu>
        </div>
      </div>
    </header>
  )
}
