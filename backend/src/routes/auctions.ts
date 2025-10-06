import express from 'express';
import { body, query, validationResult } from 'express-validator';
import { PrismaClient, AuctionStatus } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { io } from '../index';

const router = express.Router();
const prisma = new PrismaClient();

// Get all auctions with filters
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('status').optional().isIn(['DRAFT', 'ACTIVE', 'ENDED', 'CANCELLED']),
  query('category').optional().isString(),
  query('search').optional().isString(),
  query('sortBy').optional().isIn(['createdAt', 'endTime', 'currentPrice', 'title']),
  query('sortOrder').optional().isIn(['asc', 'desc'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      page = 1,
      limit = 20,
      status,
      category,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (category) {
      where.category = {
        name: {
          contains: category as string,
          mode: 'insensitive'
        }
      };
    }

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    const [auctions, total] = await Promise.all([
      prisma.auction.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { [sortBy as string]: sortOrder },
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
            take: 1,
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
      }),
      prisma.auction.count({ where })
    ]);

    res.json({
      auctions,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get auctions error:', error);
    res.status(500).json({ error: 'Failed to fetch auctions' });
  }
});

// Get single auction
router.get('/:id', async (req, res) => {
  try {
    const auction = await prisma.auction.findUnique({
      where: { id: req.params.id },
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

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    res.json({ auction });
  } catch (error) {
    console.error('Get auction error:', error);
    res.status(500).json({ error: 'Failed to fetch auction' });
  }
});

// Create auction
router.post('/', authenticateToken, [
  body('title').trim().isLength({ min: 1, max: 200 }),
  body('description').trim().isLength({ min: 1, max: 2000 }),
  body('startingPrice').isFloat({ min: 0 }),
  body('reservePrice').optional().isFloat({ min: 0 }),
  body('startTime').isISO8601(),
  body('endTime').isISO8601(),
  body('categoryId').isString(),
  body('images').optional().isArray()
], async (req: any, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      startingPrice,
      reservePrice,
      startTime,
      endTime,
      categoryId,
      images = []
    } = req.body;

    // Validate dates
    const start = new Date(startTime);
    const end = new Date(endTime);
    const now = new Date();

    if (start < now) {
      return res.status(400).json({ error: 'Start time must be in the future' });
    }

    if (end <= start) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }

    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!category) {
      return res.status(400).json({ error: 'Category not found' });
    }

    const auction = await prisma.auction.create({
      data: {
        title,
        description,
        startingPrice,
        reservePrice,
        currentPrice: startingPrice,
        startTime: start,
        endTime: end,
        categoryId,
        sellerId: req.user.id,
        images
      },
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true
          }
        },
        category: true
      }
    });

    // Emit auction created event
    io.emit('auctionCreated', auction);

    res.status(201).json({ auction });
  } catch (error) {
    console.error('Create auction error:', error);
    res.status(500).json({ error: 'Failed to create auction' });
  }
});

// Update auction
router.put('/:id', authenticateToken, [
  body('title').optional().trim().isLength({ min: 1, max: 200 }),
  body('description').optional().trim().isLength({ min: 1, max: 2000 }),
  body('reservePrice').optional().isFloat({ min: 0 }),
  body('images').optional().isArray()
], async (req: any, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const auction = await prisma.auction.findUnique({
      where: { id: req.params.id }
    });

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    // Check ownership or admin
    if (auction.sellerId !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ error: 'Not authorized to update this auction' });
    }

    // Can't update if auction has started and has bids
    if (auction.status === 'ACTIVE' && auction.currentPrice > auction.startingPrice) {
      return res.status(400).json({ error: 'Cannot update auction that has active bids' });
    }

    const updatedAuction = await prisma.auction.update({
      where: { id: req.params.id },
      data: {
        ...req.body,
        updatedAt: new Date()
      },
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true
          }
        },
        category: true
      }
    });

    // Emit auction updated event
    io.emit('auctionUpdated', updatedAuction);

    res.json({ auction: updatedAuction });
  } catch (error) {
    console.error('Update auction error:', error);
    res.status(500).json({ error: 'Failed to update auction' });
  }
});

// Delete auction
router.delete('/:id', authenticateToken, async (req: any, res) => {
  try {
    const auction = await prisma.auction.findUnique({
      where: { id: req.params.id }
    });

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    // Check ownership or admin
    if (auction.sellerId !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ error: 'Not authorized to delete this auction' });
    }

    // Can't delete if auction has bids
    if (auction.currentPrice > auction.startingPrice) {
      return res.status(400).json({ error: 'Cannot delete auction that has bids' });
    }

    await prisma.auction.delete({
      where: { id: req.params.id }
    });

    // Emit auction deleted event
    io.emit('auctionDeleted', { id: req.params.id });

    res.json({ message: 'Auction deleted successfully' });
  } catch (error) {
    console.error('Delete auction error:', error);
    res.status(500).json({ error: 'Failed to delete auction' });
  }
});

export default router;