import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: 'Electronics' },
      update: {},
      create: {
        name: 'Electronics',
        description: 'Electronic devices and gadgets',
        image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400'
      }
    }),
    prisma.category.upsert({
      where: { name: 'Art & Collectibles' },
      update: {},
      create: {
        name: 'Art & Collectibles',
        description: 'Artwork, antiques, and collectible items',
        image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400'
      }
    }),
    prisma.category.upsert({
      where: { name: 'Jewelry' },
      update: {},
      create: {
        name: 'Jewelry',
        description: 'Rings, necklaces, watches, and other jewelry',
        image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400'
      }
    }),
    prisma.category.upsert({
      where: { name: 'Fashion' },
      update: {},
      create: {
        name: 'Fashion',
        description: 'Clothing, shoes, and fashion accessories',
        image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400'
      }
    }),
    prisma.category.upsert({
      where: { name: 'Home & Garden' },
      update: {},
      create: {
        name: 'Home & Garden',
        description: 'Furniture, decor, and garden items',
        image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400'
      }
    }),
    prisma.category.upsert({
      where: { name: 'Sports & Recreation' },
      update: {},
      create: {
        name: 'Sports & Recreation',
        description: 'Sports equipment and recreational items',
        image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400'
      }
    })
  ]);

  console.log(`✅ Created ${categories.length} categories`);

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@auctiongame.com' },
    update: {},
    create: {
      email: 'admin@auctiongame.com',
      username: 'admin',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      isAdmin: true
    }
  });

  console.log('✅ Created admin user');

  // Create sample users
  const userPassword = await bcrypt.hash('user123', 12);
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'john@example.com' },
      update: {},
      create: {
        email: 'john@example.com',
        username: 'john_doe',
        password: userPassword,
        firstName: 'John',
        lastName: 'Doe'
      }
    }),
    prisma.user.upsert({
      where: { email: 'jane@example.com' },
      update: {},
      create: {
        email: 'jane@example.com',
        username: 'jane_smith',
        password: userPassword,
        firstName: 'Jane',
        lastName: 'Smith'
      }
    }),
    prisma.user.upsert({
      where: { email: 'bob@example.com' },
      update: {},
      create: {
        email: 'bob@example.com',
        username: 'bob_wilson',
        password: userPassword,
        firstName: 'Bob',
        lastName: 'Wilson'
      }
    })
  ]);

  console.log(`✅ Created ${users.length} sample users`);

  // Create sample auctions
  const now = new Date();
  const sampleAuctions = [
    {
      title: 'Vintage Rolex Submariner',
      description: 'Beautiful vintage Rolex Submariner from 1970s. Excellent condition with original box and papers.',
      startingPrice: 5000,
      reservePrice: 8000,
      startTime: new Date(now.getTime() - 24 * 60 * 60 * 1000), // Started 1 day ago
      endTime: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), // Ends in 2 days
      categoryId: categories[2].id, // Jewelry
      sellerId: users[0].id,
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
        'https://images.unsplash.com/photo-1524592094714-0f0654e20315?w=800'
      ]
    },
    {
      title: 'MacBook Pro 16" M2 Max',
      description: 'Brand new MacBook Pro 16" with M2 Max chip, 32GB RAM, 1TB SSD. Still in original packaging.',
      startingPrice: 2000,
      reservePrice: 2500,
      startTime: new Date(now.getTime() - 2 * 60 * 60 * 1000), // Started 2 hours ago
      endTime: new Date(now.getTime() + 22 * 60 * 60 * 1000), // Ends in 22 hours
      categoryId: categories[0].id, // Electronics
      sellerId: users[1].id,
      images: [
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800'
      ]
    },
    {
      title: 'Original Picasso Lithograph',
      description: 'Authentic Pablo Picasso lithograph from 1950s. Comes with certificate of authenticity.',
      startingPrice: 10000,
      reservePrice: 15000,
      startTime: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // Started 3 days ago
      endTime: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000), // Ends in 1 day
      categoryId: categories[1].id, // Art & Collectibles
      sellerId: users[2].id,
      images: [
        'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800'
      ]
    },
    {
      title: 'Diamond Engagement Ring',
      description: 'Stunning 2-carat diamond engagement ring in platinum setting. GIA certified.',
      startingPrice: 15000,
      reservePrice: 20000,
      startTime: new Date(now.getTime() + 1 * 60 * 60 * 1000), // Starts in 1 hour
      endTime: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // Ends in 3 days
      categoryId: categories[2].id, // Jewelry
      sellerId: users[0].id,
      images: [
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800'
      ]
    },
    {
      title: 'Vintage Gibson Les Paul',
      description: '1970s Gibson Les Paul Standard in cherry sunburst. Excellent condition, original case included.',
      startingPrice: 3000,
      reservePrice: 4000,
      startTime: new Date(now.getTime() - 1 * 60 * 60 * 1000), // Started 1 hour ago
      endTime: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), // Ends in 5 days
      categoryId: categories[5].id, // Sports & Recreation
      sellerId: users[1].id,
      images: [
        'https://images.unsplash.com/photo-1564186763535-ebb21ef5277f?w=800'
      ]
    }
  ];

  const auctions = await Promise.all(
    sampleAuctions.map(auctionData =>
      prisma.auction.create({
        data: {
          ...auctionData,
          currentPrice: auctionData.startingPrice,
          status: auctionData.startTime <= now ? 'ACTIVE' : 'DRAFT'
        }
      })
    )
  );

  console.log(`✅ Created ${auctions.length} sample auctions`);

  // Create some sample bids
  const sampleBids = [
    {
      auctionId: auctions[0].id, // Rolex
      bidderId: users[1].id,
      amount: 5500
    },
    {
      auctionId: auctions[0].id, // Rolex
      bidderId: users[2].id,
      amount: 6000
    },
    {
      auctionId: auctions[1].id, // MacBook
      bidderId: users[0].id,
      amount: 2200
    },
    {
      auctionId: auctions[1].id, // MacBook
      bidderId: users[2].id,
      amount: 2400
    }
  ];

  for (const bidData of sampleBids) {
    await prisma.bid.create({
      data: bidData
    });

    // Update auction current price
    await prisma.auction.update({
      where: { id: bidData.auctionId },
      data: { currentPrice: bidData.amount }
    });
  }

  console.log(`✅ Created ${sampleBids.length} sample bids`);

  console.log('🎉 Database seeded successfully!');
  console.log('\n📋 Login credentials:');
  console.log('Admin: admin@auctiongame.com / admin123');
  console.log('User 1: john@example.com / user123');
  console.log('User 2: jane@example.com / user123');
  console.log('User 3: bob@example.com / user123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });