import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { auctionAPI, bidAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useSocket } from '../contexts/SocketContext'
import { formatDistanceToNow } from 'date-fns'
import { Clock, User, Gavel, Eye, Heart, Share2 } from 'lucide-react'
import toast from 'react-hot-toast'

export const AuctionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { socket } = useSocket()
  const queryClient = useQueryClient()
  const [bidAmount, setBidAmount] = useState('')
  const [isPlacingBid, setIsPlacingBid] = useState(false)

  const { data: auctionData, isLoading } = useQuery(
    ['auction', id],
    () => auctionAPI.getAuction(id!).then(res => res.data),
    {
      enabled: !!id,
      refetchInterval: 5000, // Refetch every 5 seconds for real-time updates
    }
  )

  const { data: bidsData } = useQuery(
    ['bids', id],
    () => bidAPI.getBids(id!, { limit: 10 }).then(res => res.data),
    {
      enabled: !!id,
    }
  )

  const placeBidMutation = useMutation(
    (amount: number) => bidAPI.placeBid(id!, amount),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['auction', id])
        queryClient.invalidateQueries(['bids', id])
        toast.success('Bid placed successfully!')
        setBidAmount('')
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Failed to place bid')
      }
    }
  )

  const auction = auctionData?.auction

  useEffect(() => {
    if (socket && id) {
      socket.emit('joinAuction', id)

      socket.on('bidPlaced', (data) => {
        if (data.auctionId === id) {
          queryClient.invalidateQueries(['auction', id])
          queryClient.invalidateQueries(['bids', id])
        }
      })

      return () => {
        socket.emit('leaveAuction', id)
        socket.off('bidPlaced')
      }
    }
  }, [socket, id, queryClient])

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      navigate('/login')
      return
    }

    const amount = parseFloat(bidAmount)
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid bid amount')
      return
    }

    if (amount <= auction!.currentPrice) {
      toast.error('Bid must be higher than current price')
      return
    }

    setIsPlacingBid(true)
    try {
      await placeBidMutation.mutateAsync(amount)
    } finally {
      setIsPlacingBid(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!auction) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Auction not found</h1>
          <button
            onClick={() => navigate('/')}
            className="btn-primary"
          >
            Go back home
          </button>
        </div>
      </div>
    )
  }

  const isActive = auction.status === 'ACTIVE'
  const isEndingSoon = isActive && new Date(auction.endTime).getTime() - Date.now() < 24 * 60 * 60 * 1000
  const timeRemaining = formatDistanceToNow(new Date(auction.endTime), { addSuffix: true })
  const isOwner = user?.id === auction.seller.id
  const canBid = user && !isOwner && isActive && new Date() >= new Date(auction.startTime)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Images */}
          <div className="space-y-4">
            <div className="aspect-w-16 aspect-h-9 bg-gray-200 rounded-lg overflow-hidden">
              <img
                src={auction.image || auction.images?.[0] || '/placeholder-auction.jpg'}
                alt={auction.title}
                className="w-full h-96 object-cover"
              />
            </div>
            {auction.images && auction.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {auction.images.slice(1, 5).map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`${auction.title} ${index + 2}`}
                    className="w-full h-20 object-cover rounded-lg"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Auction Info */}
          <div className="card">
            <div className="card-body">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {auction.title}
                  </h1>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>by {auction.seller.username}</span>
                    <span>•</span>
                    <span>{auction.category.name}</span>
                    <span>•</span>
                    <span>{auction._count.bids} bids</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button className="p-2 text-gray-400 hover:text-red-500">
                    <Heart className="h-5 w-5" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-gray-600">
                    <Share2 className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap">
                  {auction.description}
                </p>
              </div>
            </div>
          </div>

          {/* Bidding History */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">Bidding History</h3>
            </div>
            <div className="card-body">
              {bidsData?.bids?.length > 0 ? (
                <div className="space-y-3">
                  {bidsData.bids.map((bid: any) => (
                    <div key={bid.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-primary-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {bid.bidder.username}
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatDistanceToNow(new Date(bid.createdAt), { addSuffix: true })}
                          </div>
                        </div>
                      </div>
                      <div className="text-lg font-bold text-gray-900">
                        ${bid.amount.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Gavel className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No bids yet. Be the first to bid!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Bidding Card */}
          <div className="card sticky top-6">
            <div className="card-body">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  ${auction.currentPrice.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">
                  Current bid
                </div>
                {auction.reservePrice && auction.currentPrice < auction.reservePrice && (
                  <div className="text-sm text-orange-600 mt-1">
                    Reserve: ${auction.reservePrice.toLocaleString()}
                  </div>
                )}
              </div>

              {/* Time Remaining */}
              <div className="flex items-center justify-center mb-6 p-3 bg-gray-50 rounded-lg">
                <Clock className="h-5 w-5 text-gray-400 mr-2" />
                <span className={`text-sm font-medium ${isEndingSoon ? 'text-red-600' : 'text-gray-700'}`}>
                  {isActive ? timeRemaining : auction.status}
                </span>
              </div>

              {/* Bid Form */}
              {canBid ? (
                <form onSubmit={handlePlaceBid} className="space-y-4">
                  <div>
                    <label htmlFor="bidAmount" className="block text-sm font-medium text-gray-700 mb-2">
                      Your bid
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        id="bidAmount"
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        min={auction.currentPrice + 0.01}
                        step="0.01"
                        className="input pl-8"
                        placeholder={`${(auction.currentPrice + 0.01).toFixed(2)}`}
                        required
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      Minimum bid: ${(auction.currentPrice + 0.01).toFixed(2)}
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={isPlacingBid}
                    className="w-full btn-primary py-3"
                  >
                    {isPlacingBid ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mx-auto"></div>
                    ) : (
                      'Place Bid'
                    )}
                  </button>
                </form>
              ) : !user ? (
                <div className="text-center">
                  <p className="text-gray-500 mb-4">Sign in to place a bid</p>
                  <button
                    onClick={() => navigate('/login')}
                    className="w-full btn-primary"
                  >
                    Sign In
                  </button>
                </div>
              ) : isOwner ? (
                <div className="text-center text-gray-500">
                  <p>You can't bid on your own auction</p>
                </div>
              ) : !isActive ? (
                <div className="text-center text-gray-500">
                  <p>This auction is not active</p>
                </div>
              ) : (
                <div className="text-center text-gray-500">
                  <p>Auction hasn't started yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Auction Stats */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">Auction Details</h3>
            </div>
            <div className="card-body space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Starting Price</span>
                <span className="font-medium">${auction.startingPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Current Price</span>
                <span className="font-medium">${auction.currentPrice.toLocaleString()}</span>
              </div>
              {auction.reservePrice && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Reserve Price</span>
                  <span className="font-medium">${auction.reservePrice.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Total Bids</span>
                <span className="font-medium">{auction._count.bids}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Started</span>
                <span className="font-medium">
                  {formatDistanceToNow(new Date(auction.startTime), { addSuffix: true })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Ends</span>
                <span className="font-medium">
                  {formatDistanceToNow(new Date(auction.endTime), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}