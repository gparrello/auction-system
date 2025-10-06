#!/bin/bash

# Auction Game Setup Script
echo "🎯 Setting up Auction Game..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p backend/uploads
mkdir -p frontend/dist

# Copy environment files
echo "⚙️ Setting up environment files..."
if [ ! -f backend/.env ]; then
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env from example"
else
    echo "ℹ️ backend/.env already exists"
fi

if [ ! -f frontend/.env ]; then
    cp frontend/.env.example frontend/.env
    echo "✅ Created frontend/.env from example"
else
    echo "ℹ️ frontend/.env already exists"
fi

# Build and start services
echo "🐳 Building and starting Docker containers..."
docker-compose build

echo "🚀 Starting services..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Run database migrations
echo "🗄️ Setting up database..."
docker-compose exec backend npx prisma db push

# Seed the database
echo "🌱 Seeding database..."
docker-compose exec backend npm run db:seed

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📋 Access your application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:3001"
echo "   Database: localhost:5432"
echo ""
echo "🔑 Demo credentials:"
echo "   Admin: admin@auctiongame.com / admin123"
echo "   User 1: john@example.com / user123"
echo "   User 2: jane@example.com / user123"
echo "   User 3: bob@example.com / user123"
echo ""
echo "📚 Useful commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Restart services: docker-compose restart"
echo "   Rebuild: docker-compose up --build"
echo ""
echo "Happy bidding! 🎯"