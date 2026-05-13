# SocialHub - Enterprise Social Media Platform

[![CI/CD Pipeline](https://github.com/yourusername/socialhub/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/yourusername/socialhub/actions/workflows/ci-cd.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A production-ready, enterprise-grade social media platform built with microservices architecture, demonstrating professional development practices, advanced security, comprehensive testing, and DevOps automation.

## Architecture

```
5 Microservices | React Frontend | MongoDB + Redis + RabbitMQ | Docker + Kubernetes
```

## Features

### Core Features
- **User Authentication**: JWT-based auth with refresh token rotation, RBAC, and account lockout
- **User Profiles**: Customizable profiles with follow/unfollow system
- **Posts & Feed**: Create, like, comment on posts with real-time feed updates
- **Real-time Notifications**: WebSocket-powered notifications for interactions
- **Search**: Full-text search for users and content

### Enterprise Features
- **Microservices Architecture**: 5 independent, scalable services
- **Advanced Security**: Helmet, rate limiting, CSRF, input sanitization, password policy
- **Caching Strategy**: Redis-based caching for profiles, feeds, and trending content
- **Event-Driven Architecture**: RabbitMQ for async inter-service communication
- **Comprehensive Monitoring**: Prometheus + Grafana for metrics, ELK stack for logging
- **CI/CD Pipeline**: Automated testing, building, and deployment with GitHub Actions
- **Container Orchestration**: Docker Compose for dev, Kubernetes for production

## Tech Stack

### Backend
- **Runtime**: Node.js 20 with TypeScript
- **Framework**: Express.js
- **Databases**: MongoDB 7 (primary), Redis 7 (caching)
- **Message Queue**: RabbitMQ
- **Authentication**: JWT (access + refresh tokens)
- **Real-time**: Socket.IO (WebSocket)

### Frontend
- **Framework**: React 18 with TypeScript
- **State Management**: Redux Toolkit
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios with interceptors

### DevOps
- **Containers**: Docker
- **Orchestration**: Kubernetes
- **CI/CD**: GitHub Actions
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)

## Getting Started

### Quick Start (Docker)
```bash
git clone https://github.com/yourusername/socialhub.git
cd socialhub
cp .env.example .env  # Edit with your secrets
docker-compose up --build
```

Access: http://localhost:3000

### Development Setup
See [Development Guide](docs/development-guide.md) for detailed setup instructions.

### Deployment
See [Deployment Guide](docs/deployment-guide.md) for production deployment.

## Project Structure

```
socialhub/
├── services/                    # Microservices
│   ├── auth-service/           # Authentication & Authorization
│   ├── user-service/           # User profiles & relationships
│   ├── post-service/           # Posts & interactions
│   ├── notification-service/   # Real-time notifications
│   └── api-gateway/            # API Gateway
├── frontend/                   # React TypeScript application
├── kubernetes/                 # Kubernetes manifests
├── monitoring/                 # Prometheus, Grafana, Logstash configs
├── docs/                      # Documentation
└── .github/workflows/         # CI/CD pipelines
```

## API Documentation

Full API documentation is available in [docs/api-documentation.md](docs/api-documentation.md).

### Key Endpoints
| Endpoint | Description | Auth |
|----------|-------------|------|
| POST /api/auth/register | Register new user | No |
| POST /api/auth/login | Login | No |
| GET /api/auth/me | Get profile | Yes |
| GET /api/users/search | Search users | No |
| GET /api/posts/feed | Get timeline | Yes |
| POST /api/posts | Create post | Yes |

## Testing

```bash
# Run all tests
npm test

# Run tests for specific service
cd services/auth-service && npm test

# Run frontend tests
cd frontend && npm test

# Run E2E tests
cd frontend && npm run test:e2e
```

## Monitoring

- **Metrics**: Prometheus (http://localhost:9090)
- **Dashboards**: Grafana (http://localhost:3001, admin/admin)
- **Logs**: Kibana (http://localhost:5601)

## Performance

- Response Time: <200ms for 95% of requests
- Availability: 99.9% uptime target
- Test Coverage: 80%+ across all services
- Security Score: A+ on security headers

## Future Improvements

- [ ] Implement GraphQL API layer
- [ ] Add file upload service with CDN
- [ ] Implement direct messaging system
- [ ] Add AI-powered content recommendations
- [ ] Implement multi-region deployment
- [ ] Add mobile app (React Native)
- [ ] Implement advanced analytics dashboard

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- Built as a capstone project demonstrating enterprise development practices
- Inspired by modern social media platforms and enterprise architecture patterns
