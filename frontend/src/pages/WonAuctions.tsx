import React, { useState } from 'react'
import { useQuery } from 'react-query'
import { userAPI } from '../services/api'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { formatDistanceToNow } from 'date-fns'
import { Trophy, MessageCircle, Star, CheckCircle } from 'lucide-react'

export const WonAuctions: React.FC = () => {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 12
  })

  const { data: auctionsData, isLoading } = useQuery(
    ['wonAuctions', filters],
    () => userAPI.getWonAuctions(filters).then(res => res.data),
    {
      keepPreviousData: true
    }
  )

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Won Auctions</h1>
        <p className="mt-2 text-gray-600">
          Congratulations! Here are the auctions you've won.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <>
          <div className="space-y-4">
            {auctionsData?.auctions?.map((auction: any) => (
              <div key={auction.id} className="card hover:shadow-md transition-shadow">
                <div className="card-body">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-start space-x-4">
                        <img
                          src={auction.image || auction.images?.[0] || '/placeholder-auction.jpg'}
                          alt={auction.title}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="text-lg font-medium text-gray-900 truncate">
                              {auction.title}
                            </h3>
                            <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <Trophy className="h-3 w-3 mr-1" />
                              Won
                            </div>
                          </div>
                          <p className="text-sm text-gray-500 mb-2">
                            by {auction.seller.username} • {auction.category.name}
                          </p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <div className="flex items-center">
                              <CheckCircle className="h-4 w-4 mr-1" />
                              <span>
                                Ended {formatDistanceToNow(new Date(auction.endTime), { addSuffix: true })}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900 mb-2">
                        ${auction.currentPrice.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-500">
                        Final Price
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        Contact the seller to arrange payment and delivery
                      </div>
                      <div className="flex space-x-2">
                        <button className="btn-outline flex items-center text-sm">
                          <MessageCircle className="h-4 w-4 mr-1" />
                          Contact Seller
                        </button>
                        <button className="btn-outline flex items-center text-sm">
                          <Star className="h-4 w-4 mr-1" />
                          Leave Review
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {auctionsData?.auctions?.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Trophy className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No won auctions yet
              </h3>
              <p className="text-gray-500">
                Keep bidding on auctions to win amazing items!
              </p>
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