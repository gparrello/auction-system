import React from 'react'
import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { Clock, Eye, Gavel } from 'lucide-react'

interface AuctionCardProps {
  auction: {
    id: string
    title: string
    description: string
    image?: string
    images?: string[]
    currentPrice: number
    startingPrice: number
    reservePrice?: number
    endTime: string
    startTime: string
    status: string
    seller: {
      id: string
      username: string
      firstName: string
      lastName: string
    }
    category: {
      id: string
      name: string
    }
    bids: Array<{
      id: string
      amount: number
      bidder: {
        id: string
        username: string
      }
    }>
    _count: {
      bids: number
    }
  }
}

export const AuctionCard: React.FC<AuctionCardProps> = ({ auction }) => {
  const isActive = auction.status === 'ACTIVE'
  const isEndingSoon = isActive && new Date(auction.endTime).getTime() - Date.now() < 24 * 60 * 60 * 1000
  const timeRemaining = formatDistanceToNow(new Date(auction.endTime), { addSuffix: true })
  
  const displayImage = auction.image || auction.images?.[0] || '/placeholder-auction.jpg'

  return (
    <Link to={`/auction/${auction.id}`} className="group">
      <div className="card overflow-hidden hover:shadow-lg transition-shadow duration-200">
        {/* Image */}
        <div className="relative aspect-w-16 aspect-h-12 bg-gray-200">
          <img
            src={displayImage}
            alt={auction.title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
          />
          {isEndingSoon && (
            <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">
              Ending Soon
            </div>
          )}
          <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded-full text-xs">
            {auction.category.name}
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {auction.title}
          </h3>
          
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {auction.description}
          </p>

          {/* Price */}
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-lg font-bold text-gray-900">
                ${auction.currentPrice.toLocaleString()}
              </div>
              {auction.reservePrice && auction.currentPrice < auction.reservePrice && (
                <div className="text-xs text-gray-500">
                  Reserve: ${auction.reservePrice.toLocaleString()}
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Bids</div>
              <div className="font-medium">{auction._count.bids}</div>
            </div>
          </div>

          {/* Time remaining */}
          <div className="flex items-center text-sm text-gray-500 mb-3">
            <Clock className="h-4 w-4 mr-1" />
            {isActive ? (
              <span className={isEndingSoon ? 'text-red-600 font-medium' : ''}>
                {timeRemaining}
              </span>
            ) : (
              <span className="text-gray-400">
                {auction.status === 'ENDED' ? 'Ended' : 'Not started'}
              </span>
            )}
          </div>

          {/* Seller */}
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>by {auction.seller.username}</span>
            <div className="flex items-center">
              <Eye className="h-4 w-4 mr-1" />
              <span>View</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}