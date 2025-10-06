import React, { useState } from 'react'
import { useQuery } from 'react-query'
import { bidAPI } from '../services/api'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { formatDistanceToNow } from 'date-fns'
import { Gavel, Clock, TrendingUp, TrendingDown } from 'lucide-react'

export const MyBids: React.FC = () => {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 12
  })

  const { data: bidsData, isLoading } = useQuery(
    ['myBids', filters],
    () => bidAPI.getMyBids(filters).then(res => res.data),
    {
      keepPreviousData: true
    }
  )

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }))
  }

  const getBidStatus = (auction: any, bid: any) => {
    if (auction.status === 'ENDED') {
      const isHighestBid = auction.bids?.[0]?.id === bid.id
      return isHighestBid ? 'won' : 'lost'
    }
    if (auction.status === 'ACTIVE') {
      const isHighestBid = auction.bids?.[0]?.id === bid.id
      return isHighestBid ? 'leading' : 'outbid'
    }
    return 'pending'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'won':
        return 'bg-green-100 text-green-800'
      case 'lost':
        return 'bg-red-100 text-red-800'
      case 'leading':
        return 'bg-blue-100 text-blue-800'
      case 'outbid':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'won':
        return 'Won'
      case 'lost':
        return 'Lost'
      case 'leading':
        return 'Leading'
      case 'outbid':
        return 'Outbid'
      default:
        return 'Pending'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Bids</h1>
        <p className="mt-2 text-gray-600">
          Track all your bids and their current status.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <>
          <div className="space-y-4">
            {bidsData?.bids?.map((bid: any) => {
              const auction = bid.auction
              const status = getBidStatus(auction, bid)
              const isEndingSoon = auction.status === 'ACTIVE' && 
                new Date(auction.endTime).getTime() - Date.now() < 24 * 60 * 60 * 1000

              return (
                <div key={bid.id} className="card hover:shadow-md transition-shadow">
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
                            <h3 className="text-lg font-medium text-gray-900 truncate">
                              {auction.title}
                            </h3>
                            <p className="text-sm text-gray-500 mb-2">
                              by {auction.seller.username} • {auction.category.name}
                            </p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              <div className="flex items-center">
                                <Clock className="h-4 w-4 mr-1" />
                                <span>
                                  {auction.status === 'ACTIVE' 
                                    ? formatDistanceToNow(new Date(auction.endTime), { addSuffix: true })
                                    : auction.status
                                  }
                                </span>
                              </div>
                              <div className="flex items-center">
                                <Gavel className="h-4 w-4 mr-1" />
                                <span>{auction._count.bids} bids</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900 mb-2">
                          ${bid.amount.toLocaleString()}
                        </div>
                        <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                          {getStatusText(status)}
                        </div>
                        {isEndingSoon && auction.status === 'ACTIVE' && (
                          <div className="mt-2 text-xs text-red-600 font-medium">
                            Ending Soon!
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Current Price vs Your Bid */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Current Price:</span>
                        <span className="font-medium">${auction.currentPrice.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm mt-1">
                        <span className="text-gray-500">Your Bid:</span>
                        <div className="flex items-center">
                          <span className="font-medium">${bid.amount.toLocaleString()}</span>
                          {auction.currentPrice > bid.amount ? (
                            <TrendingUp className="h-4 w-4 text-red-500 ml-1" />
                          ) : auction.currentPrice < bid.amount ? (
                            <TrendingDown className="h-4 w-4 text-green-500 ml-1" />
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {bidsData?.bids?.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Gavel className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No bids found
              </h3>
              <p className="text-gray-500">
                You haven't placed any bids yet. Start bidding on auctions!
              </p>
            </div>
          )}

          {/* Pagination */}
          {bidsData?.pagination && bidsData.pagination.pages > 1 && (
            <div className="flex justify-center">
              <div className="flex space-x-2">
                <button
                  onClick={() => handlePageChange(filters.page - 1)}
                  disabled={filters.page === 1}
                  className="btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                
                {Array.from({ length: Math.min(5, bidsData.pagination.pages) }, (_, i) => {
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
                  disabled={filters.page === bidsData.pagination.pages}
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