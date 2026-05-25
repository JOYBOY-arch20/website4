# Docker Configuration

## Dockerfile.backend
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    postgresql-client \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy project
COPY . .

# Create necessary directories
RUN mkdir -p logs staticfiles

# Collect static files
RUN python manage.py collectstatic --noinput

# Expose port
EXPOSE 8000

# Run gunicorn
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "--workers", "4", "freshlogic.wsgi:application"]
```

## Dockerfile.frontend
```dockerfile
FROM node:18-alpine as builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source
COPY . .

# Build
RUN npm run build

# Production stage
FROM node:18-alpine

WORKDIR /app

# Install serve to run the app
RUN npm install -g serve

# Copy built app from builder
COPY --from=builder /app/build ./build

# Copy public files
COPY --from=builder /app/public ./public

# Expose port
EXPOSE 3000

# Set environment variables
ENV REACT_APP_API_URL=http://api:8000/api
ENV REACT_APP_ENV=production

# Start app
CMD ["serve", "-s", "build", "-l", "3000"]
```

## docker-compose.yml
```yaml
version: '3.8'

services:
  # PostgreSQL Database
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: freshlogic
      POSTGRES_USER: freshlogic_user
      POSTGRES_PASSWORD: change_this_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U freshlogic_user"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis Cache (optional)
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Backend API
  api:
    build:
      context: ./backend
      dockerfile: ../docker/Dockerfile.backend
    environment:
      DEBUG: "False"
      ENVIRONMENT: production
      SECRET_KEY: ${SECRET_KEY}
      DATABASE_URL: postgresql://freshlogic_user:change_this_password@db:5432/freshlogic
      REDIS_URL: redis://redis:6379/1
      CORS_ALLOWED_ORIGINS: http://localhost:3000,http://127.0.0.1:3000
    ports:
      - "8000:8000"
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./backend:/app
    command: >
      sh -c "python manage.py migrate &&
             python manage.py collectstatic --noinput &&
             gunicorn --bind 0.0.0.0:8000 --workers 4 freshlogic.wsgi:application"

  # Frontend React App
  frontend:
    build:
      context: ./frontend
      dockerfile: ../docker/Dockerfile.frontend
    environment:
      REACT_APP_API_URL: http://api:8000/api
      REACT_APP_ENV: production
    ports:
      - "3000:3000"
    depends_on:
      - api
    volumes:
      - ./frontend:/app

volumes:
  postgres_data:
```

## .dockerignore
```
node_modules
npm-debug.log
build
dist
.git
.gitignore
README.md
.env
.env.local
.env.*.local
__pycache__
*.pyc
.pytest_cache
.coverage
htmlcov
db.sqlite3
venv
.venv
logs
staticfiles
media
.DS_Store
```

---

## Running with Docker Compose

### 1. Create .env file
```bash
cp docs/.env.example .env
```

### 2. Start services
```bash
docker-compose up -d
```

### 3. Run migrations
```bash
docker-compose exec api python manage.py migrate
```

### 4. Access applications
- Frontend: http://localhost:3000
- API: http://localhost:8000
- Database: localhost:5432

### 5. Stop services
```bash
docker-compose down
```