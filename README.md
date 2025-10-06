# Auction Game - Self-Hosted Auction System

A comprehensive, self-hosted auction system built with modern technologies and designed for easy Docker deployment.

## Features

- 🔐 **User Authentication & Authorization** - Secure JWT-based auth system
- 🏷️ **Auction Management** - Create, edit, and manage auctions
- 💰 **Bidding System** - Real-time bidding with auto-bidding support
- ⏰ **Time-based Auctions** - Automatic auction end times
- 🎯 **Reserve Prices** - Set minimum bid requirements
- 📧 **Email Notifications** - Automated email alerts
- 🔍 **Search & Filtering** - Advanced search and category filtering
- 👨‍💼 **Admin Panel** - Complete system administration
- 📱 **Mobile Responsive** - Works on all devices
- 🐳 **Docker Ready** - Easy deployment with Docker Compose

## Tech Stack

- **Backend**: Node.js, Express, TypeScript, PostgreSQL, Prisma
- **Frontend**: React, TypeScript, Tailwind CSS
- **Real-time**: Socket.io
- **Authentication**: JWT
- **Email**: Nodemailer
- **Database**: PostgreSQL
- **Cache**: Redis
- **Deployment**: Docker, Docker Compose

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Git

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd auction-game
```

2. Configure environment variables:
```bash
# Edit docker-compose.yml and update:
# - JWT_SECRET (generate a secure random string)
# - SMTP_USER and SMTP_PASS (for email notifications)
```

3. Start the application:
```bash
docker-compose up -d
```

4. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Database: localhost:5432

### Development

For development with hot reload:

```bash
# Install dependencies
npm install
cd backend && npm install
cd ../frontend && npm install

# Start development servers
npm run dev
```

## API Documentation

The API documentation will be available at `http://localhost:3001/api-docs` when running.

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://auction_user:auction_password@postgres:5432/auction_db` |
| `REDIS_URL` | Redis connection string | `redis://redis:6379` |
| `JWT_SECRET` | JWT signing secret | `your-super-secret-jwt-key-change-this-in-production` |
| `SMTP_HOST` | SMTP server host | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP server port | `587` |
| `SMTP_USER` | SMTP username | `your-email@gmail.com` |
| `SMTP_PASS` | SMTP password | `your-app-password` |

## License

MIT License - see LICENSE file for details.