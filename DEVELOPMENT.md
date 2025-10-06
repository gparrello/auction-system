# Development Guide

This guide will help you set up the Auction Game for local development.

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- Git

## Quick Start

1. **Clone and setup:**
   ```bash
   git clone <repository-url>
   cd auction-game
   ./setup.sh
   ```

2. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

## Development Setup

### Backend Development

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Set up environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Set up database:**
   ```bash
   npx prisma db push
   npm run db:seed
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

### Frontend Development

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Set up environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

## Project Structure

```
auction-game/
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── middleware/     # Express middleware
│   │   └── index.ts        # Main server file
│   ├── prisma/             # Database schema and migrations
│   └── Dockerfile          # Production Docker image
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── services/       # API services
│   │   └── App.tsx         # Main app component
│   └── Dockerfile          # Production Docker image
├── docker-compose.yml      # Production setup
├── docker-compose.dev.yml  # Development setup
└── setup.sh               # Quick setup script
```

## API Documentation

The API follows RESTful conventions:

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Auctions
- `GET /api/auctions` - List auctions (with filters)
- `GET /api/auctions/:id` - Get auction details
- `POST /api/auctions` - Create auction (authenticated)
- `PUT /api/auctions/:id` - Update auction (owner/admin)
- `DELETE /api/auctions/:id` - Delete auction (owner/admin)

### Bids
- `POST /api/bids` - Place bid (authenticated)
- `GET /api/bids/auction/:id` - Get auction bids
- `GET /api/bids/my-bids` - Get user's bids

### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category (admin)
- `PUT /api/categories/:id` - Update category (admin)
- `DELETE /api/categories/:id` - Delete category (admin)

### Admin
- `GET /api/admin/stats` - Get system statistics
- `GET /api/admin/users` - List users (admin)
- `PUT /api/admin/users/:id/status` - Update user status (admin)
- `GET /api/admin/auctions` - List all auctions (admin)
- `PUT /api/admin/auctions/:id/status` - Update auction status (admin)

## Database Schema

The application uses PostgreSQL with Prisma ORM. Key entities:

- **Users**: User accounts with authentication
- **Auctions**: Auction listings with timing and pricing
- **Bids**: Individual bids on auctions
- **Categories**: Auction categories
- **Notifications**: User notifications
- **AutoBids**: Automatic bidding configurations

## Real-time Features

The application uses Socket.io for real-time features:

- Live bid updates
- Auction status changes
- User notifications
- Auction ending alerts

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://user:password@localhost:5432/auction_db
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
PORT=3001
NODE_ENV=development
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3001
```

## Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Deployment

### Production with Docker

1. **Build and start:**
   ```bash
   docker-compose up --build -d
   ```

2. **Set up database:**
   ```bash
   docker-compose exec backend npx prisma db push
   docker-compose exec backend npm run db:seed
   ```

### Manual Deployment

1. **Backend:**
   ```bash
   cd backend
   npm install
   npm run build
   npm start
   ```

2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run build
   # Serve dist/ directory with nginx or similar
   ```

## Troubleshooting

### Common Issues

1. **Database connection errors:**
   - Ensure PostgreSQL is running
   - Check DATABASE_URL in .env
   - Run `npx prisma db push`

2. **Redis connection errors:**
   - Ensure Redis is running
   - Check REDIS_URL in .env

3. **Email not working:**
   - Check SMTP credentials in .env
   - Use app-specific password for Gmail

4. **Frontend not connecting to backend:**
   - Check VITE_API_URL in frontend/.env
   - Ensure backend is running on correct port

### Logs

View application logs:
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.