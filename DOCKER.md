# Docker Setup for GitHub Message Planner

This document explains how to run the GitHub Message Planner using Docker containers.

## 🐳 Quick Start

### Production Build
```bash
# Build and run the production container
docker-compose up --build

# Access the application at http://localhost:3000
```

### Development Build
```bash
# Run with hot reload for development
docker-compose --profile dev up --build

# Access the application at http://localhost:5173
```

### Full Stack (with database)
```bash
# Run with PostgreSQL and Redis
docker-compose --profile full up --build
```

## 📋 Available Commands

### Build Commands
```bash
# Build production image
docker build -t github-message-planner:latest .

# Build development image
docker build -f Dockerfile.dev -t github-message-planner:dev .
```

### Run Commands
```bash
# Run production container
docker run -p 3000:80 github-message-planner:latest

# Run development container
docker run -p 5173:5173 -v $(pwd):/app github-message-planner:dev

# Run with environment variables
docker run -p 3000:80 -e NODE_ENV=production github-message-planner:latest
```

### Docker Compose Commands
```bash
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# Stop all services
docker-compose down

# Rebuild and start
docker-compose up --build

# View logs
docker-compose logs -f

# Scale services
docker-compose up --scale github-message-planner=3
```

## 🔧 Configuration

### Environment Variables
```bash
# Production
NODE_ENV=production
PORT=80

# Development
NODE_ENV=development
VITE_PORT=5173
```

### Docker Compose Profiles
- **Default**: Production build with nginx
- **dev**: Development build with hot reload
- **full**: Production build with PostgreSQL and Redis

## 📁 File Structure

```
├── Dockerfile              # Production multi-stage build
├── Dockerfile.dev          # Development build
├── docker-compose.yml      # Service orchestration
├── nginx.conf              # Nginx configuration
└── .dockerignore           # Files to exclude from build
```

## 🚀 Deployment Options

### 1. Single Container Deployment
```bash
# Build and push to registry
docker build -t your-registry/github-message-planner:latest .
docker push your-registry/github-message-planner:latest

# Deploy to server
docker run -d -p 80:80 --name github-planner your-registry/github-message-planner:latest
```

### 2. Docker Swarm Deployment
```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.yml github-planner
```

### 3. Kubernetes Deployment
```yaml
# k8s-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: github-message-planner
spec:
  replicas: 3
  selector:
    matchLabels:
      app: github-message-planner
  template:
    metadata:
      labels:
        app: github-message-planner
    spec:
      containers:
      - name: github-message-planner
        image: your-registry/github-message-planner:latest
        ports:
        - containerPort: 80
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "200m"
```

## 🔍 Monitoring and Health Checks

### Health Check
The container includes a health check that verifies the application is responding:
```bash
# Check container health
docker ps
docker inspect <container_id> | grep Health
```

### Logs
```bash
# View application logs
docker-compose logs -f github-message-planner

# View nginx logs
docker-compose logs -f nginx
```

## 🛠️ Development Workflow

### Local Development
```bash
# Start development environment
docker-compose --profile dev up

# Make changes to source code (hot reload enabled)
# Access at http://localhost:5173

# Stop development environment
docker-compose --profile dev down
```

### Testing
```bash
# Run tests in container
docker-compose exec github-message-planner npm test

# Run linting
docker-compose exec github-message-planner npm run lint
```

## 🔒 Security Considerations

### Production Security
- Nginx configuration includes security headers
- Container runs as non-root user
- Health checks prevent unhealthy containers from receiving traffic
- Resource limits prevent resource exhaustion

### Network Security
```bash
# Create custom network
docker network create github-planner-network

# Run with custom network
docker run --network github-planner-network -p 3000:80 github-message-planner:latest
```

## 📊 Performance Optimization

### Multi-stage Build
The Dockerfile uses multi-stage builds to:
- Reduce final image size
- Separate build dependencies from runtime
- Optimize for production deployment

### Nginx Optimization
- Gzip compression enabled
- Static asset caching
- Security headers
- Client-side routing support

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Check what's using the port
   lsof -i :3000
   
   # Kill the process or use different port
   docker run -p 3001:80 github-message-planner:latest
   ```

2. **Build failures**
   ```bash
   # Clean build cache
   docker system prune -a
   
   # Rebuild without cache
   docker-compose build --no-cache
   ```

3. **Permission issues**
   ```bash
   # Fix file permissions
   sudo chown -R $USER:$USER .
   ```

### Debug Commands
```bash
# Enter container shell
docker-compose exec github-message-planner sh

# Check container resources
docker stats

# Inspect container configuration
docker inspect <container_id>
```

## 📈 Scaling

### Horizontal Scaling
```bash
# Scale the application
docker-compose up --scale github-message-planner=3

# Use load balancer (nginx)
# Configure nginx upstream in nginx.conf
```

### Vertical Scaling
```bash
# Increase memory limit
docker run -m 512m github-message-planner:latest

# Increase CPU limit
docker run --cpus="1.5" github-message-planner:latest
```

## 🔄 CI/CD Integration

### GitHub Actions Example
```yaml
name: Build and Deploy
on:
  push:
    branches: [main]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Build Docker image
      run: docker build -t github-message-planner:${{ github.sha }} .
    - name: Push to registry
      run: docker push your-registry/github-message-planner:${{ github.sha }}
```

## 📝 Best Practices

1. **Use specific tags** instead of `latest`
2. **Scan images** for vulnerabilities
3. **Use multi-stage builds** for smaller images
4. **Set resource limits** to prevent resource exhaustion
5. **Use health checks** for better monitoring
6. **Keep base images updated** for security patches
7. **Use .dockerignore** to exclude unnecessary files
8. **Run containers as non-root** for security
