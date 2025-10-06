import React, { useState } from 'react'
import { useQuery } from 'react-query'
import { userAPI } from '../services/api'
import { AuctionCard } from '../components/AuctionCard'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { PlusCircle, Filter } from 'lucide-react'

export const MyAuctions: React.FC = () => {
  const [filters, setFilters] = useState({
    status: '',
    page: 1,
    limit: 12
  })

  const { data: auctionsData, isLoading } = useQuery(
    ['myAuctions', filters],
    () => userAPI.getMyAuctions(filters).then(res => res.data),
    {
      keepPreviousData: true
    }
  )

  const handleFilterChange = (newFilters: Partial<typeof filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }))
  }

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }))
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Auctions</h1>
          <p className="mt-2 text-gray-600">
            Manage your auction listings and track their performance.
          </p>
        </div>
        <a
          href="/create-auction"
          className="btn-primary flex items-center"
        >
          <PlusCircle className="h-4 w-4 mr-2" />
          Create Auction
        </a>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-body">
          <div className="flex items-center space-x-4">
            <Filter className="h-5 w-5 text-gray-400" />
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange({ status: e.target.value })}
              className="input"
            >
              <option value="">All Status</option>
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="ENDED">Ended</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Auctions Grid */}
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {auctionsData?.auctions?.map((auction: any) => (
              <AuctionCard key={auction.id} auction={auction} />
            ))}
          </div>

          {auctionsData?.auctions?.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <PlusCircle className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No auctions found
              </h3>
              <p className="text-gray-500 mb-4">
                {filters.status 
                  ? 'No auctions match your current filter'
                  : 'You haven\'t created any auctions yet'
                }
              </p>
              <a
                href="/create-auction"
                className="btn-primary"
              >
                Create Your First Auction
              </a>
            </div>
          )}

          {/* Pagination */}
          {auctionsData?.pagination && auctionsData.pagination.pages > 1 && (
            <div className="flex justify-center">
              <div className="flex space-x-2">
                <button
                  onClick={() => handlePageChange(filters.page - 1)}
                  disabled={filters.page === 1}
                  className="btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                
                {Array.from({ length: Math.min(5, auctionsData.pagination.pages) }, (_, i) => {
                  const page = i + 1
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`btn ${
                        page === filters.page
                          ? 'btn-primary'
                          : 'btn-outline'
                      }`}
                    >
                      {page}
                    </button>
                  )
                })}
                
                <button
                  onClick={() => handlePageChange(filters.page + 1)}
                  disabled={filters.page === auctionsData.pagination.pages}
                  className="btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}