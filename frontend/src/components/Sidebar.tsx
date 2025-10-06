import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { 
  Home, 
  Gavel, 
  PlusCircle, 
  User, 
  Settings,
  BarChart3,
  Users,
  Tag,
  Bell
} from 'lucide-react'
import clsx from 'clsx'

export const Sidebar: React.FC = () => {
  const { user } = useAuth()
  const location = useLocation()

  const navigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'My Auctions', href: '/my-auctions', icon: Gavel },
    { name: 'My Bids', href: '/my-bids', icon: User },
    { name: 'Won Auctions', href: '/won-auctions', icon: Settings },
    { name: 'Create Auction', href: '/create-auction', icon: PlusCircle },
  ]

  const adminNavigation = [
    { name: 'Dashboard', href: '/admin', icon: BarChart3 },
    { name: 'Users', href: '/admin/users', icon: Users },
    { name: 'Auctions', href: '/admin/auctions', icon: Gavel },
    { name: 'Categories', href: '/admin/categories', icon: Tag },
  ]

  return (
    <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:pt-16">
      <div className="flex-1 flex flex-col min-h-0 bg-white border-r border-gray-200">
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {/* Regular navigation */}
            {navigation.map((item) => {
              const isActive = location.pathname === item.href
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={clsx(
                    'group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors',
                    isActive
                      ? 'bg-primary-100 text-primary-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <item.icon
                    className={clsx(
                      'mr-3 h-5 w-5 flex-shrink-0',
                      isActive ? 'text-primary-500' : 'text-gray-400 group-hover:text-gray-500'
                    )}
                  />
                  {item.name}
                </Link>
              )
            })}

            {/* Admin navigation */}
            {user?.isAdmin && (
              <>
                <div className="pt-6">
                  <div className="px-2">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Administration
                    </h3>
                  </div>
                  <div className="mt-2 space-y-1">
                    {adminNavigation.map((item) => {
                      const isActive = location.pathname === item.href
                      return (
                        <Link
                          key={item.name}
                          to={item.href}
                          className={clsx(
                            'group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors',
                            isActive
                              ? 'bg-primary-100 text-primary-900'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          )}
                        >
                          <item.icon
                            className={clsx(
                              'mr-3 h-5 w-5 flex-shrink-0',
                              isActive ? 'text-primary-500' : 'text-gray-400 group-hover:text-gray-500'
                            )}
                          />
                          {item.name}
                        </Link>
                      )
                    })}
                  </div>
                </div>
              </>
            )}
          </nav>
        </div>
      </div>
    </div>
  )
}