# SocialHub Development Guide

## Getting Started

### Prerequisites
- Node.js 20+
- npm 9+
- Docker Desktop
- Git
- MongoDB Compass (optional)

### Initial Setup

```bash
# Install dependencies for all services
cd services/auth-service && npm install
cd ../user-service && npm install
cd ../post-service && npm install
cd ../notification-service && npm install
cd ../api-gateway && npm install

# Install frontend dependencies
cd frontend && npm install

# Install root dev dependencies
npm install
```

### Environment Variables
Copy `.env.example` to `.env` in the root directory and configure:

```env
# JWT Configuration
JWT_SECRET=dev-jwt-secret
JWT_REFRESH_SECRET=dev-refresh-secret

# Database
MONGO_ROOT_PASSWORD=devpassword

# Redis
REDIS_PASSWORD=devredispass

# RabbitMQ
RABBITMQ_USER=admin
RABBITMQ_PASSWORD=devrabbitpass
```

## Project Structure

```
socialhub/
├── services/
│   ├── auth-service/          # Authentication & Authorization
│   │   ├── src/
│   │   │   ├── config/        # Configuration files
│   │   │   ├── controllers/   # Request handlers
│   │   │   ├── middleware/     # Express middleware
│   │   │   ├── models/         # MongoDB models
│   │   │   ├── routes/        # API routes
│   │   │   ├── utils/         # Utilities
│   │   │   └── validators/    # Input validation
│   │   └── tests/             # Test files
│   ├── user-service/          # User profiles & relationships
│   ├── post-service/          # Posts & interactions
│   ├── notification-service/  # Real-time notifications
│   └── api-gateway/           # API Gateway
├── frontend/                  # React TypeScript app
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API & WebSocket clients
│   │   ├── store/           # Redux store
│   │   ├── types/           # TypeScript types
│   │   └── utils/           # Utility functions
│   └── tests/               # Test files
├── kubernetes/               # K8s manifests
├── monitoring/               # Monitoring configs
└── docs/                    # Documentation
```

## Development Workflow

### Running Services Individually

```bash
# Terminal 1: Auth Service
cd services/auth-service && npm run dev

# Terminal 2: User Service
cd services/user-service && npm run dev

# Terminal 3: Post Service
cd services/post-service && npm run dev

# Terminal 4: Notification Service
cd services/notification-service && npm run dev

# Terminal 5: API Gateway
cd services/api-gateway && npm run dev

# Terminal 6: Frontend
cd frontend && npm run dev
```

### Running with Docker Compose
```bash
# Start everything
docker-compose up --build

# Start specific services
docker-compose up auth-service post-service -d

# View logs
docker-compose logs -f auth-service
```

## Code Style

### TypeScript
- Use strict TypeScript configuration
- Define interfaces for all data structures
- Use type inference where possible
- Avoid `any` type

### Naming Conventions
- Files: camelCase for utilities, PascalCase for components
- Variables: camelCase
- Types/Interfaces: PascalCase with I prefix for interfaces
- Constants: UPPER_SNAKE_CASE

### Commit Messages
Follow conventional commits:
- `feat:` New feature
- `fix:` Bug fix
- `refactor:` Code refactoring
- `test:` Adding tests
- `docs:` Documentation
- `chore:` Maintenance

## Testing

### Running Tests

```bash
# All services
npm test

# Individual service
cd services/auth-service && npm test

# Frontend tests
cd frontend && npm test

# E2E tests
cd frontend && npm run test:e2e
```

### Writing Tests
- Unit tests for utility functions
- Integration tests for API endpoints
- E2E tests for critical user flows
- Aim for 80%+ coverage

## Code Review Process

1. Create feature branch from `develop`
2. Implement changes with tests
3. Run linter and all tests
4. Create pull request to `develop`
5. At least one approval required
6. Squash merge to `develop`
7. Release branch from `develop` to `main`

## Performance Optimization

### Database
- Use indexes on frequently queried fields
- Implement pagination for list endpoints
- Use MongoDB aggregation pipeline for complex queries

### Caching
- Cache user profiles (5 min TTL)
- Cache feed posts (2 min TTL)
- Cache trending hashtags (10 min TTL)
- Invalidate cache on data changes

### Frontend
- Code splitting with lazy loading
- Memoize expensive computations
- Optimize images and assets
- Use virtual scrolling for long lists

## Debugging

### Logs
- Winston logging in all services
- Log levels: error, warn, info, debug
- Structured JSON logging in production
- Log shipping to ELK stack

### Common Issues

**MongoDB Connection Refused**
- Ensure MongoDB is running: `docker-compose up mongodb`
- Check connection string in environment variables

**JWT Token Expired**
- Tokens expire after 15 minutes
- Use refresh token endpoint to get new tokens
- Check system clock synchronization

**RabbitMQ Connection Failed**
- Ensure RabbitMQ is running
- Check credentials in environment variables
- Verify queue names match consumer bindings
