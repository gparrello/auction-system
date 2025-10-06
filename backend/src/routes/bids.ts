import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { io } from '../index';
import { sendNotification } from '../services/notificationService';

const router = express.Router();
const prisma = new PrismaClient();

// Place a bid
router.post('/', authenticateToken, [
  body('auctionId').isString(),
  body('amount').isFloat({ min: 0 })
], async (req: any, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { auctionId, amount } = req.body;

    // Get auction
    const auction = await prisma.auction.findUnique({
      where: { id: auctionId },
      include: {
        seller: true,
        bids: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { bidder: true }
        }
      }
    });

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    // Check if auction is active
    if (auction.status !== 'ACTIVE') {
      return res.status(400).json({ error: 'Auction is not active' });
    }

    // Check if auction has ended
    if (new Date() > auction.endTime) {
      return res.status(400).json({ error: 'Auction has ended' });
    }

    // Check if auction has started
    if (new Date() < auction.startTime) {
      return res.status(400).json({ error: 'Auction has not started yet' });
    }

    // Check if user is not the seller
    if (auction.sellerId === req.user.id) {
      return res.status(400).json({ error: 'Cannot bid on your own auction' });
    }

    // Check minimum bid amount
    const minimumBid = auction.currentPrice + 0.01;
    if (amount < minimumBid) {
      return res.status(400).json({ 
        error: 'Bid too low', 
        message: `Minimum bid is $${minimumBid.toFixed(2)}` 
      });
    }

    // Check if user already has the highest bid
    const highestBid = auction.bids[0];
    if (highestBid && highestBid.bidderId === req.user.id) {
      return res.status(400).json({ error: 'You already have the highest bid' });
    }

    // Create bid
    const bid = await prisma.bid.create({
      data: {
        auctionId,
        bidderId: req.user.id,
        amount
      },
      include: {
        bidder: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    // Update auction current price
    const updatedAuction = await prisma.auction.update({
      where: { id: auctionId },
      data: { currentPrice: amount },
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true
          }
        },
        category: true,
        bids: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            bidder: {
              select: {
                id: true,
                username: true
              }
            }
          }
        },
        _count: {
          select: { bids: true }
        }
      }
    });

    // Notify previous highest bidder if different
    if (highestBid && highestBid.bidderId !== req.user.id) {
      await sendNotification({
        userId: highestBid.bidderId,
        title: 'You\'ve been outbid!',
        message: `Your bid on "${auction.title}" has been outbid by $${amount.toFixed(2)}`,
        type: 'BID_OUTBID'
      });
    }

    // Notify seller
    await sendNotification({
      userId: auction.sellerId,
      title: 'New bid received',
      message: `Your auction "${auction.title}" received a bid of $${amount.toFixed(2)}`,
      type: 'BID_PLACED'
    });

    // Emit real-time updates
    io.emit('bidPlaced', {
      auctionId,
      bid,
      auction: updatedAuction
    });

    res.status(201).json({ bid, auction: updatedAuction });
  } catch (error) {
    console.error('Place bid error:', error);
    res.status(500).json({ error: 'Failed to place bid' });
  }
});

// Get bids for an auction
router.get('/auction/:auctionId', async (req, res) => {
  try {
    const { auctionId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const [bids, total] = await Promise.all([
      prisma.bid.findMany({
        where: { auctionId },
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          bidder: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true
            }
          }
        }
      }),
      prisma.bid.count({ where: { auctionId } })
    ]);

    res.json({
      bids,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get bids error:', error);
    res.status(500).json({ error: 'Failed to fetch bids' });
  }
});

// Get user's bids
router.get('/my-bids', authenticateToken, async (req: any, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [bids, total] = await Promise.all([
      prisma.bid.findMany({
        where: { bidderId: req.user.id },
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          auction: {
            include: {
              seller: {
                select: {
                  id: true,
                  username: true
                }
              },
              category: true
            }
          }
        }
      }),
      prisma.bid.count({ where: { bidderId: req.user.id } })
    ]);

    res.json({
      bids,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get user bids error:', error);
    res.status(500).json({ error: 'Failed to fetch user bids' });
  }
});

export default router;