import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface NotificationData {
  userId: string;
  title: string;
  message: string;
  type: 'BID_PLACED' | 'BID_OUTBID' | 'AUCTION_ENDING' | 'AUCTION_ENDED' | 'AUCTION_WON' | 'AUCTION_LOST' | 'SYSTEM';
}

export const sendNotification = async (data: NotificationData) => {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type
      }
    });

    // Emit real-time notification
    const { io } = await import('../index');
    io.to(`user:${data.userId}`).emit('notification', notification);

    return notification;
  } catch (error) {
    console.error('Failed to send notification:', error);
    throw error;
  }
};

export const sendBidNotification = async (
  auctionId: string,
  bidderId: string,
  amount: number
) => {
  try {
    const auction = await prisma.auction.findUnique({
      where: { id: auctionId },
      include: {
        seller: true,
        bids: {
          orderBy: { createdAt: 'desc' },
          take: 2,
          include: { bidder: true }
        }
      }
    });

    if (!auction) return;

    // Notify seller
    await sendNotification({
      userId: auction.sellerId,
      title: 'New Bid Received',
      message: `Your auction "${auction.title}" received a bid of $${amount.toFixed(2)}`,
      type: 'BID_PLACED'
    });

    // Notify previous highest bidder if different
    const previousBid = auction.bids[1]; // Second highest bid
    if (previousBid && previousBid.bidderId !== bidderId) {
      await sendNotification({
        userId: previousBid.bidderId,
        title: 'You\'ve Been Outbid!',
        message: `Your bid on "${auction.title}" has been outbid by $${amount.toFixed(2)}`,
        type: 'BID_OUTBID'
      });
    }
  } catch (error) {
    console.error('Failed to send bid notification:', error);
  }
};

export const sendAuctionEndedNotification = async (auctionId: string) => {
  try {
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

    if (!auction) return;

    const winner = auction.bids[0];
    const allBidders = await prisma.bid.findMany({
      where: { auctionId },
      select: { bidderId: true },
      distinct: ['bidderId']
    });

    // Notify winner
    if (winner) {
      await sendNotification({
        userId: winner.bidderId,
        title: 'Congratulations! You Won!',
        message: `You won the auction "${auction.title}" with a final price of $${auction.currentPrice.toFixed(2)}`,
        type: 'AUCTION_WON'
      });
    }

    // Notify seller
    await sendNotification({
      userId: auction.sellerId,
      title: winner ? 'Auction Sold!' : 'Auction Ended',
      message: winner 
        ? `Your auction "${auction.title}" sold for $${auction.currentPrice.toFixed(2)}`
        : `Your auction "${auction.title}" ended with no bids`,
      type: 'AUCTION_ENDED'
    });

    // Notify other bidders
    for (const bidder of allBidders) {
      if (bidder.bidderId !== winner?.bidderId && bidder.bidderId !== auction.sellerId) {
        await sendNotification({
          userId: bidder.bidderId,
          title: 'Auction Ended',
          message: `The auction "${auction.title}" ended. You didn't win this time.`,
          type: 'AUCTION_LOST'
        });
      }
    }
  } catch (error) {
    console.error('Failed to send auction ended notification:', error);
  }
};

export const sendAuctionEndingNotification = async (auctionId: string) => {
  try {
    const auction = await prisma.auction.findUnique({
      where: { id: auctionId }
    });

    if (!auction) return;

    const allBidders = await prisma.bid.findMany({
      where: { auctionId },
      select: { bidderId: true },
      distinct: ['bidderId']
    });

    // Notify all bidders
    for (const bidder of allBidders) {
      await sendNotification({
        userId: bidder.bidderId,
        title: 'Auction Ending Soon!',
        message: `The auction "${auction.title}" is ending soon. Place your final bid!`,
        type: 'AUCTION_ENDING'
      });
    }

    // Notify seller
    await sendNotification({
      userId: auction.sellerId,
      title: 'Auction Ending Soon!',
      message: `Your auction "${auction.title}" is ending soon.`,
      type: 'AUCTION_ENDING'
    });
  } catch (error) {
    console.error('Failed to send auction ending notification:', error);
  }
};