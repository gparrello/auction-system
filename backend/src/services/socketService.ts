import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const initializeSocket = (io: Server) => {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join auction room
    socket.on('joinAuction', (auctionId: string) => {
      socket.join(`auction:${auctionId}`);
      console.log(`User ${socket.id} joined auction ${auctionId}`);
    });

    // Leave auction room
    socket.on('leaveAuction', (auctionId: string) => {
      socket.leave(`auction:${auctionId}`);
      console.log(`User ${socket.id} left auction ${auctionId}`);
    });

    // Join user room for notifications
    socket.on('joinUser', (userId: string) => {
      socket.join(`user:${userId}`);
      console.log(`User ${socket.id} joined user room ${userId}`);
    });

    // Handle bidding
    socket.on('placeBid', async (data: { auctionId: string; amount: number; userId: string }) => {
      try {
        // Validate bid
        const auction = await prisma.auction.findUnique({
          where: { id: data.auctionId }
        });

        if (!auction || auction.status !== 'ACTIVE') {
          socket.emit('bidError', { message: 'Auction not available for bidding' });
          return;
        }

        if (new Date() > auction.endTime) {
          socket.emit('bidError', { message: 'Auction has ended' });
          return;
        }

        if (data.amount <= auction.currentPrice) {
          socket.emit('bidError', { message: 'Bid amount must be higher than current price' });
          return;
        }

        // Create bid
        const bid = await prisma.bid.create({
          data: {
            auctionId: data.auctionId,
            bidderId: data.userId,
            amount: data.amount
          },
          include: {
            bidder: {
              select: {
                id: true,
                username: true
              }
            }
          }
        });

        // Update auction
        const updatedAuction = await prisma.auction.update({
          where: { id: data.auctionId },
          data: { currentPrice: data.amount }
        });

        // Emit to auction room
        io.to(`auction:${data.auctionId}`).emit('bidPlaced', {
          bid,
          auction: updatedAuction
        });

        // Notify all users about new bid
        io.emit('auctionUpdated', {
          id: data.auctionId,
          currentPrice: data.amount
        });

      } catch (error) {
        console.error('Socket bid error:', error);
        socket.emit('bidError', { message: 'Failed to place bid' });
      }
    });

    // Handle auction ending
    socket.on('auctionEnding', (auctionId: string) => {
      io.to(`auction:${auctionId}`).emit('auctionEnding', {
        auctionId,
        message: 'Auction ending soon!'
      });
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  // Check for ending auctions every minute
  setInterval(async () => {
    try {
      const endingAuctions = await prisma.auction.findMany({
        where: {
          status: 'ACTIVE',
          endTime: {
            lte: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes from now
            gte: new Date()
          }
        }
      });

      for (const auction of endingAuctions) {
        io.to(`auction:${auction.id}`).emit('auctionEnding', {
          auctionId: auction.id,
          message: 'Auction ending soon!'
        });
      }
    } catch (error) {
      console.error('Error checking ending auctions:', error);
    }
  }, 60000); // Check every minute

  // Check for ended auctions every 30 seconds
  setInterval(async () => {
    try {
      const endedAuctions = await prisma.auction.findMany({
        where: {
          status: 'ACTIVE',
          endTime: {
            lte: new Date()
          }
        },
        include: {
          bids: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            include: {
              bidder: true
            }
          },
          seller: true
        }
      });

      for (const auction of endedAuctions) {
        // Update auction status
        await prisma.auction.update({
          where: { id: auction.id },
          data: { status: 'ENDED' }
        });

        // Notify auction room
        io.to(`auction:${auction.id}`).emit('auctionEnded', {
          auctionId: auction.id,
          winner: auction.bids[0]?.bidder || null,
          finalPrice: auction.currentPrice
        });

        // Notify winner
        if (auction.bids[0]) {
          io.to(`user:${auction.bids[0].bidderId}`).emit('auctionWon', {
            auctionId: auction.id,
            auctionTitle: auction.title,
            finalPrice: auction.currentPrice
          });
        }

        // Notify seller
        io.to(`user:${auction.sellerId}`).emit('auctionSold', {
          auctionId: auction.id,
          auctionTitle: auction.title,
          finalPrice: auction.currentPrice,
          winner: auction.bids[0]?.bidder || null
        });
      }
    } catch (error) {
      console.error('Error checking ended auctions:', error);
    }
  }, 30000); // Check every 30 seconds
};