import { createClient } from 'redis';

let redisClient: any = null;

export const initializeRedis = async () => {
  try {
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379'
    });

    redisClient.on('error', (err: Error) => {
      console.error('Redis Client Error:', err);
    });

    await redisClient.connect();
    console.log('✅ Redis connected successfully');
  } catch (error) {
    console.error('❌ Failed to connect to Redis:', error);
    throw error;
  }
};

export const getRedisClient = () => {
  if (!redisClient) {
    throw new Error('Redis client not initialized');
  }
  return redisClient;
};

// Cache auction data
export const cacheAuction = async (auctionId: string, auctionData: any, ttl: number = 300) => {
  try {
    const client = getRedisClient();
    await client.setEx(`auction:${auctionId}`, ttl, JSON.stringify(auctionData));
  } catch (error) {
    console.error('Failed to cache auction:', error);
  }
};

// Get cached auction
export const getCachedAuction = async (auctionId: string) => {
  try {
    const client = getRedisClient();
    const cached = await client.get(`auction:${auctionId}`);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error('Failed to get cached auction:', error);
    return null;
  }
};

// Cache user session
export const cacheUserSession = async (userId: string, sessionData: any, ttl: number = 3600) => {
  try {
    const client = getRedisClient();
    await client.setEx(`session:${userId}`, ttl, JSON.stringify(sessionData));
  } catch (error) {
    console.error('Failed to cache user session:', error);
  }
};

// Get cached user session
export const getCachedUserSession = async (userId: string) => {
  try {
    const client = getRedisClient();
    const cached = await client.get(`session:${userId}`);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error('Failed to get cached user session:', error);
    return null;
  }
};

// Rate limiting
export const checkRateLimit = async (key: string, limit: number, window: number) => {
  try {
    const client = getRedisClient();
    const current = await client.incr(key);
    
    if (current === 1) {
      await client.expire(key, window);
    }
    
    return current <= limit;
  } catch (error) {
    console.error('Failed to check rate limit:', error);
    return true; // Allow if Redis fails
  }
};

// Auto-bid processing
export const processAutoBids = async (auctionId: string, currentPrice: number) => {
  try {
    const prisma = (await import('@prisma/client')).PrismaClient;
    const db = new prisma();

    const autoBids = await db.autoBid.findMany({
      where: {
        auctionId,
        isActive: true,
        maxAmount: { gt: currentPrice }
      },
      include: {
        bidder: true
      },
      orderBy: { maxAmount: 'asc' }
    });

    for (const autoBid of autoBids) {
      const bidAmount = Math.min(currentPrice + 0.01, autoBid.maxAmount);
      
      if (bidAmount > currentPrice) {
        // Place auto bid
        const bid = await db.bid.create({
          data: {
            auctionId,
            bidderId: autoBid.bidderId,
            amount: bidAmount
          }
        });

        // Update auction
        await db.auction.update({
          where: { id: auctionId },
          data: { currentPrice: bidAmount }
        });

        // Emit real-time update
        const { io } = await import('../index');
        io.emit('autoBidPlaced', {
          auctionId,
          bid,
          bidder: autoBid.bidder
        });

        // If this was the max amount, deactivate auto bid
        if (bidAmount >= autoBid.maxAmount) {
          await db.autoBid.update({
            where: { id: autoBid.id },
            data: { isActive: false }
          });
        }

        return bidAmount; // Return new current price
      }
    }

    return currentPrice;
  } catch (error) {
    console.error('Failed to process auto bids:', error);
    return currentPrice;
  }
};