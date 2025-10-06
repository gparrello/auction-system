import React, { useState } from 'react'
import { useQuery } from 'react-query'
import { auctionAPI, categoryAPI } from '../services/api'
import { AuctionCard } from '../components/AuctionCard'
import { CategoryFilter } from '../components/CategoryFilter'
import { SearchBar } from '../components/SearchBar'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { PlusCircle, TrendingUp, Clock, Users } from 'lucide-react'

export const Home: React.FC = () => {
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    status: 'ACTIVE',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
    limit: 12
  })

  const { data: auctionsData, isLoading: auctionsLoading } = useQuery(
    ['auctions', filters],
    () => auctionAPI.getAuctions(filters).then(res => res.data),
    {
      keepPreviousData: true
    }
  )

  const { data: categoriesData } = useQuery(
    'categories',
    () => categoryAPI.getCategories().then(res => res.data)
  )

  const { data: statsData } = useQuery(
    'homeStats',
    () => auctionAPI.getAuctions({ status: 'ACTIVE', limit: 1 }).then(res => res.data)
  )

  const handleFilterChange = (newFilters: Partial<typeof filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }))
  }

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }))
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-purple-600 rounded-2xl p-8 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Welcome to Auction Game
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-primary-100">
            Discover amazing items, place bids, and win auctions in real-time
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg">
              Browse Auctions
            </button>
            <button className="btn border-2 border-white text-white hover:bg-white hover:text-primary-600 px-8 py-3 text-lg">
              Create Auction
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card p-6 text-center">
          <TrendingUp className="h-8 w-8 text-primary-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">
            {statsData?.pagination?.total || 0}
          </div>
          <div className="text-sm text-gray-500">Active Auctions</div>
        </div>
        <div className="card p-6 text-center">
          <Users className="h-8 w-8 text-green-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">1,234</div>
          <div className="text-sm text-gray-500">Active Bidders</div>
        </div>
        <div className="card p-6 text-center">
          <Clock className="h-8 w-8 text-orange-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">567</div>
          <div className="text-sm text-gray-500">Ending Soon</div>
        </div>
        <div className="card p-6 text-center">
          <PlusCircle className="h-8 w-8 text-purple-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">89</div>
          <div className="text-sm text-gray-500">New Today</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <SearchBar
          value={filters.search}
          onChange={(search) => handleFilterChange({ search })}
          placeholder="Search auctions..."
        />
        
        <CategoryFilter
          categories={categoriesData?.categories || []}
          selectedCategory={filters.category}
          onCategoryChange={(category) => handleFilterChange({ category })}
        />
      </div>

      {/* Auctions Grid */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {filters.search ? 'Search Results' : 'Featured Auctions'}
          </h2>
          <div className="flex items-center space-x-2">
            <select
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split('-')
                handleFilterChange({ sortBy, sortOrder })
              }}
              className="input text-sm"
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="endTime-asc">Ending Soon</option>
              <option value="currentPrice-desc">Highest Price</option>
              <option value="currentPrice-asc">Lowest Price</option>
            </select>
          </div>
        </div>

        {auctionsLoading ? (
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
                  <Gavel className="h-16 w-16 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No auctions found
                </h3>
                <p className="text-gray-500">
                  {filters.search 
                    ? 'Try adjusting your search terms'
                    : 'Check back later for new auctions'
                  }
                </p>
              </div>
            )}

            {/* Pagination */}
            {auctionsData?.pagination && auctionsData.pagination.pages > 1 && (
              <div className="flex justify-center mt-8">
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
    </div>
  )
}