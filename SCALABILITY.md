# Scalability & Deployment Notes

This document outlines the scalability strategies and deployment readiness of the PrimeTrade Task Manager API.

---

## 🏗️ Current Architecture

The application follows a **modular monolith** pattern:
- **Layered architecture**: Routes → Dependencies → Models → Database
- **API versioning** (`/api/v1/`) allows introducing breaking changes via `/api/v2/` without affecting existing clients
- **Separation of concerns**: Models, schemas, routes, and utilities are in separate modules
- **Dependency injection**: FastAPI's `Depends()` system makes components easily swappable

---

## 📈 Horizontal Scaling Strategies

### 1. Stateless API Design
The API is fully stateless — JWT tokens are self-contained, requiring no server-side session storage. This means:
- Any instance can handle any request
- Easy horizontal scaling behind a load balancer
- No sticky sessions required

### 2. Load Balancing
```
                    ┌─────────────────┐
  Client ──────►   │  Load Balancer   │
                    │  (Nginx/ALB)     │
                    └───────┬─────────┘
                  ┌─────────┼─────────┐
                  ▼         ▼         ▼
             Instance 1  Instance 2  Instance 3
             (FastAPI)   (FastAPI)   (FastAPI)
                  └─────────┼─────────┘
                            ▼
                      PostgreSQL
                    (Primary + Replicas)
```

**Implementation**:
- Deploy multiple FastAPI instances behind **Nginx** or **AWS ALB**
- Use **Gunicorn** with Uvicorn workers: `gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker`

### 3. Database Scaling
- **Connection Pooling**: SQLAlchemy's built-in pool, or **PgBouncer** for PostgreSQL
- **Read Replicas**: Route read queries to replicas, writes to primary
- **Indexing**: Email (unique index) and owner_id (foreign key index) are already indexed
- **Migration to PostgreSQL**: Switch `DATABASE_URL` in `.env` — SQLAlchemy handles the rest

---

## ⚡ Caching with Redis

### Token Blacklisting
```python
# Invalidate JWT tokens on logout (currently not implemented)
redis_client.setex(f"blacklist:{token_jti}", ttl_seconds, "1")
```

### Frequently Accessed Data
```python
# Cache task lists per user
cache_key = f"tasks:user:{user_id}:status:{status}"
cached = redis_client.get(cache_key)
if cached:
    return json.loads(cached)
# ... fetch from DB and cache
redis_client.setex(cache_key, 300, json.dumps(tasks))  # 5 min TTL
```

### Rate Limiting
- Use Redis-backed rate limiting (e.g., `slowapi` library)
- Prevent brute-force attacks on login endpoint
- Configurable limits per endpoint

---

## 🐳 Docker Deployment

### Dockerfile (Backend)
```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Docker Compose
```yaml
version: '3.8'
services:
  api:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/primetrade
    depends_on:
      - db

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: primetrade
      POSTGRES_PASSWORD: password
    volumes:
      - pgdata:/var/lib/postgresql/data

  frontend:
    build: ./frontend
    ports:
      - "5173:80"

volumes:
  pgdata:
```

---

## 🔀 Microservices Decomposition (Future)

As the application grows, it can be decomposed into independent services:

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Auth Service │    │ Task Service │    │ Notification │
│  - Register   │    │ - CRUD       │    │  Service     │
│  - Login      │    │ - Filtering  │    │  - Email     │
│  - JWT        │    │ - Assignment │    │  - Webhooks  │
└─────────────┘    └─────────────┘    └─────────────┘
       │                  │                  │
       └──────────────────┼──────────────────┘
                          │
                   Message Queue
                   (RabbitMQ/Kafka)
```

Each service would:
- Have its own database (Database per Service pattern)
- Communicate via REST or message queues
- Be independently deployable and scalable
- Use API Gateway for routing (e.g., Kong, Traefik)

---

## 🔒 Production Security Checklist

- [ ] Use strong, randomly generated `JWT_SECRET_KEY`
- [ ] Enable HTTPS (TLS termination at load balancer)
- [ ] Restrict CORS origins to production domains
- [ ] Add rate limiting on auth endpoints
- [ ] Implement token refresh mechanism
- [ ] Enable database connection encryption (SSL)
- [ ] Set up log aggregation (ELK stack / CloudWatch)
- [ ] Add health check endpoints for monitoring
- [ ] Use environment-specific configurations
- [ ] Regular dependency security audits (`pip audit`)

---

## 📊 Monitoring & Logging

### Recommended Stack
- **Application Monitoring**: Prometheus + Grafana
- **Log Aggregation**: ELK (Elasticsearch, Logstash, Kibana)
- **Error Tracking**: Sentry
- **Health Checks**: `/` endpoint returns API status

### Key Metrics to Track
- Request latency (P50, P95, P99)
- Error rates by endpoint
- Active database connections
- JWT token generation/validation rates
- Task creation/completion rates

---

## 🚀 Deployment Platforms

| Platform | Recommended For | Notes |
|----------|----------------|-------|
| **Railway** | Quick deployment | Free tier, auto-deploys from GitHub |
| **Render** | Production | Free PostgreSQL, auto-scaling |
| **AWS (ECS/EKS)** | Enterprise | Full control, complex setup |
| **DigitalOcean App Platform** | Mid-scale | Simple, affordable |
| **Vercel** | Frontend only | Use for React app, API elsewhere |
