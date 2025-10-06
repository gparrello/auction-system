import React from 'react'
import { useQuery } from 'react-query'
import { adminAPI } from '../services/api'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { 
  Users, 
  Gavel, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  Eye,
  BarChart3,
  Activity
} from 'lucide-react'

export const AdminDashboard: React.FC = () => {
  const { data: statsData, isLoading } = useQuery(
    'adminStats',
    () => adminAPI.getStats().then(res => res.data)
  )

  if (isLoading) {
    return <LoadingSpinner />
  }

  const stats = statsData?.stats
  const recentActivity = statsData?.recentActivity

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Overview of your auction platform's performance and activity.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {stats?.totalUsers || 0}
                </div>
                <div className="text-sm text-gray-500">
                  Total Users
                </div>
                <div className="text-xs text-green-600">
                  {stats?.activeUsers || 0} active
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Gavel className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {stats?.totalAuctions || 0}
                </div>
                <div className="text-sm text-gray-500">
                  Total Auctions
                </div>
                <div className="text-xs text-blue-600">
                  {stats?.activeAuctions || 0} active
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {stats?.totalBids || 0}
                </div>
                <div className="text-sm text-gray-500">
                  Total Bids
                </div>
                <div className="text-xs text-gray-500">
                  All time
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <BarChart3 className="h-8 w-8 text-orange-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {stats?.totalCategories || 0}
                </div>
                <div className="text-sm text-gray-500">
                  Categories
                </div>
                <div className="text-xs text-gray-500">
                  Available
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Auctions */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-medium text-gray-900">Recent Auctions</h2>
          </div>
          <div className="card-body">
            {recentActivity?.auctions?.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.auctions.map((auction: any) => (
                  <div key={auction.id} className="flex items-center space-x-3">
                    <img
                      src={auction.image || '/placeholder-auction.jpg'}
                      alt={auction.title}
                      className="w-10 h-10 object-cover rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {auction.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        by {auction.seller.username} • {auction.category.name}
                      </p>
                    </div>
                    <div className="text-sm text-gray-500">
                      ${auction.currentPrice.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500">
                <Gavel className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p>No recent auctions</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Bids */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-medium text-gray-900">Recent Bids</h2>
          </div>
          <div className="card-body">
            {recentActivity?.bids?.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.bids.map((bid: any) => (
                  <div key={bid.id} className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <DollarSign className="h-5 w-5 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {bid.auction.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        by {bid.bidder.username}
                      </p>
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      ${bid.amount.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500">
                <Activity className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p>No recent bids</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-medium text-gray-900">Quick Actions</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/admin/users"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Users className="h-8 w-8 text-blue-600 mr-4" />
              <div>
                <h3 className="font-medium text-gray-900">Manage Users</h3>
                <p className="text-sm text-gray-500">View and manage user accounts</p>
              </div>
            </a>

            <a
              href="/admin/auctions"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Gavel className="h-8 w-8 text-green-600 mr-4" />
              <div>
                <h3 className="font-medium text-gray-900">Manage Auctions</h3>
                <p className="text-sm text-gray-500">Monitor and moderate auctions</p>
              </div>
            </a>

            <a
              href="/admin/categories"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <BarChart3 className="h-8 w-8 text-purple-600 mr-4" />
              <div>
                <h3 className="font-medium text-gray-900">Manage Categories</h3>
                <p className="text-sm text-gray-500">Add and edit auction categories</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}