# SocialHub Deployment Guide

## Prerequisites
- Docker & Docker Compose
- Kubernetes cluster (for production)
- Node.js 20+
- MongoDB 7+
- Redis 7+
- RabbitMQ 3+

## Local Development

### 1. Clone and Setup
```bash
git clone https://github.com/yourusername/socialhub.git
cd socialhub
```

### 2. Environment Variables
Create `.env` file in root:
```env
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
MONGO_ROOT_PASSWORD=secure-mongo-password
REDIS_PASSWORD=secure-redis-password
RABBITMQ_USER=admin
RABBITMQ_PASSWORD=secure-rabbit-password
GRAFANA_PASSWORD=secure-grafana-password
```

### 3. Run with Docker Compose
```bash
docker-compose up --build
```

### 4. Access Services
- Frontend: http://localhost:3000
- API Gateway: http://localhost:4000
- Grafana: http://localhost:3001 (admin:secure-grafana-password)
- Prometheus: http://localhost:9090
- Kibana: http://localhost:5601
- RabbitMQ Management: http://localhost:15672 (admin:secure-rabbit-password)

## Production Deployment (Kubernetes)

### 1. Build and Push Docker Images
```bash
# Build all services
docker build -f Dockerfile.auth-service -t ghcr.io/yourorg/auth-service:latest .
docker build -f Dockerfile.user-service -t ghcr.io/yourorg/user-service:latest .
docker build -f Dockerfile.post-service -t ghcr.io/yourorg/post-service:latest .
docker build -f Dockerfile.notification-service -t ghcr.io/yourorg/notification-service:latest .
docker build -f Dockerfile.api-gateway -t ghcr.io/yourorg/api-gateway:latest .
docker build -f Dockerfile.frontend -t ghcr.io/yourorg/frontend:latest .

# Push to registry
docker push ghcr.io/yourorg/auth-service:latest
# ... repeat for all services
```

### 2. Create Kubernetes Secrets
```bash
kubectl create namespace social-media

kubectl create secret generic app-secrets \
  --namespace=social-media \
  --from-literal=jwt-secret='your-production-jwt-secret' \
  --from-literal=jwt-refresh-secret='your-production-refresh-secret' \
  --from-literal=mongo-root-password='secure-mongo-password' \
  --from-literal=redis-password='secure-redis-password' \
  --from-literal=rabbitmq-password='secure-rabbit-password'
```

### 3. Deploy Infrastructure
```bash
kubectl apply -f kubernetes/services/infrastructure.yaml
```

### 4. Deploy Application
```bash
kubectl apply -f kubernetes/configmaps/
kubectl apply -f kubernetes/deployments/
```

### 5. Verify Deployment
```bash
kubectl get pods -n social-media
kubectl get services -n social-media
kubectl rollout status deployment -n social-media --all
```

### 6. Configure Ingress
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: social-media-ingress
  namespace: social-media
spec:
  rules:
  - host: api.socialhub.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: api-gateway
            port:
              number: 4000
  - host: socialhub.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: frontend
            port:
              number: 3000
```

## Scaling

### Horizontal Pod Autoscaling
```bash
kubectl autoscale deployment auth-service --cpu-percent=70 --min=2 --max=10 -n social-media
kubectl autoscale deployment post-service --cpu-percent=70 --min=2 --max=10 -n social-media
kubectl autoscale deployment api-gateway --cpu-percent=70 --min=2 --max=10 -n social-media
```

### Database Scaling
- MongoDB: Use MongoDB Atlas or replica sets
- Redis: Cluster mode for caching
- RabbitMQ: Clustered deployment

## Monitoring

### Prometheus Metrics
Each service exposes metrics at `/metrics` endpoint. Prometheus scrapes every 15s.

### Grafana Dashboards
Access at http://localhost:3001 with default credentials (admin:admin).

Pre-configured dashboards:
- Service Health Overview
- Request Rate & Latency
- Error Rates
- Resource Usage (CPU/Memory)

### Logging with ELK Stack
- Filebeat ships logs to Logstash
- Logstash processes and forwards to Elasticsearch
- Kibana provides visualization and search

## Backup and Recovery

### MongoDB Backup
```bash
# Automated backup script
mongodump --uri="mongodb://admin:password@mongodb:27017" --out=/backups/$(date +%Y%m%d)
```

### Disaster Recovery
1. Restore MongoDB from latest backup
2. Redeploy Kubernetes manifests
3. Verify all services are healthy
4. Run smoke tests

## CI/CD Pipeline
The GitHub Actions workflow automatically:
1. Runs linting and tests on all services
2. Builds Docker images
3. Pushes to GitHub Container Registry
4. Deploys to Kubernetes cluster
