import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const router = express.Router();
const prisma = new PrismaClient();

// Get user profile
router.get('/profile', async (req: any, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
        isAdmin: true,
        createdAt: true,
        _count: {
          select: {
            auctions: true,
            bids: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', [
  body('firstName').optional().trim().isLength({ min: 1, max: 50 }),
  body('lastName').optional().trim().isLength({ min: 1, max: 50 }),
  body('username').optional().isLength({ min: 3, max: 20 }).matches(/^[a-zA-Z0-9_]+$/),
  body('avatar').optional().isURL()
], async (req: any, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { firstName, lastName, username, avatar } = req.body;

    // Check if username is taken (if provided)
    if (username) {
      const existingUser = await prisma.user.findFirst({
        where: {
          username,
          id: { not: req.user.id }
        }
      });

      if (existingUser) {
        return res.status(400).json({ error: 'Username already taken' });
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(username && { username }),
        ...(avatar && { avatar }),
        updatedAt: new Date()
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
        isAdmin: true,
        updatedAt: true
      }
    });

    res.json({ user: updatedUser });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Change password
router.put('/change-password', [
  body('currentPassword').exists(),
  body('newPassword').isLength({ min: 6 })
], async (req: any, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;

    // Get user with password
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashedPassword }
    });

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// Get user's auctions
router.get('/auctions', async (req: any, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { sellerId: req.user.id };
    if (status) {
      where.status = status;
    }

    const [auctions, total] = await Promise.all([
      prisma.auction.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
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
    console.error('Get user auctions error:', error);
    res.status(500).json({ error: 'Failed to fetch user auctions' });
  }
});

// Get user's won auctions
router.get('/won-auctions', async (req: any, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Find auctions where user has the highest bid and auction has ended
    const endedAuctions = await prisma.auction.findMany({
      where: {
        status: 'ENDED',
        endTime: { lt: new Date() }
      },
      include: {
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
        category: true,
        seller: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    // Filter auctions where user won
    const wonAuctions = endedAuctions.filter(auction => 
      auction.bids[0]?.bidderId === req.user.id
    );

    const paginatedAuctions = wonAuctions.slice(skip, skip + Number(limit));

    res.json({
      auctions: paginatedAuctions,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: wonAuctions.length,
        pages: Math.ceil(wonAuctions.length / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get won auctions error:', error);
    res.status(500).json({ error: 'Failed to fetch won auctions' });
  }
});

export default router;