import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import AuctionCard from '../../components/AuctionCard'

const mockAuction = {
  id: '1',
  title: 'Test Auction',
  description: 'A test auction item',
  image: 'https://example.com/image.jpg',
  images: ['https://example.com/image.jpg'],
  currentPrice: 100,
  startingPrice: 50,
  reservePrice: 75,
  endTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  startTime: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  status: 'ACTIVE',
  seller: {
    id: '1',
    username: 'testuser',
    firstName: 'Test',
    lastName: 'User',
  },
  category: {
    id: '1',
    name: 'Electronics',
  },
  bids: [],
  _count: {
    bids: 0,
  },
}

describe('AuctionCard', () => {
  it('renders auction information correctly', () => {
    render(<AuctionCard auction={mockAuction} />)
    
    expect(screen.getByText('Test Auction')).toBeInTheDocument()
    expect(screen.getByText('A test auction item')).toBeInTheDocument()
    expect(screen.getByText('$100')).toBeInTheDocument()
    expect(screen.getByText('by testuser')).toBeInTheDocument()
    expect(screen.getByText('Electronics')).toBeInTheDocument()
  })

  it('displays correct bid count', () => {
    const auctionWithBids = {
      ...mockAuction,
      _count: { bids: 5 },
    }
    
    render(<AuctionCard auction={auctionWithBids} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('shows reserve price when available', () => {
    render(<AuctionCard auction={mockAuction} />)
    expect(screen.getByText('Reserve: $75')).toBeInTheDocument()
  })
})