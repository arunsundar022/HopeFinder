# HopeFinder

A microservices-based platform that connects patients with rare disease clinical trials. The application consists of a React/Vite frontend and several Node.js backend services, orchestrated with Docker Compose and proxied by Nginx.

---

## Architecture Overview

| Component             | Container Name            | Internal Port |
|-----------------------|---------------------------|---------------|
| React Client (Vite)   | `hopefinder-client`       | —             |
| Nginx (reverse proxy) | `hopefinder-nginx`        | **80** (host) |
| Auth Service          | `hopefinder-auth`         | 4001          |
| Profile Service       | `hopefinder-profile`      | 4002          |
| Matching Service      | `hopefinder-matching`     | 4003          |
| Integration Service   | `hopefinder-integration`  | 4004          |
| Notification Service  | `hopefinder-notification` | 4005          |
| Export Service        | `hopefinder-export`       | 4006          |
| MongoDB               | `hopefinder-mongo`        | 27017         |
| Redis                 | `hopefinder-redis`        | 6379          |

---

## Prerequisites

Make sure the following are installed before running the application:

- [Node.js](https://nodejs.org/) v18+ and npm
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)
- Git

Verify your setup:

```bash
node --version
npm --version
docker --version
docker compose version
```

---

## Environment Setup

1. Copy the example environment file:

```bash
cp .env.example .env
```

2. Open `.env` and fill in the required values:

| Variable               | Description                                      |
|------------------------|--------------------------------------------------|
| `MONGO_USER`           | MongoDB admin username                           |
| `MONGO_PASSWORD`       | MongoDB admin password                           |
| `REDIS_PASSWORD`       | Redis password                                   |
| `JWT_ACCESS_SECRET`    | 64-byte random hex string for access tokens      |
| `JWT_REFRESH_SECRET`   | 64-byte random hex string for refresh tokens     |

Generate secure JWT secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Run it **twice** — once for `JWT_ACCESS_SECRET` and once for `JWT_REFRESH_SECRET`.

---

## Running with Docker (Recommended)

All services, the database, Redis, and Nginx are started with a single command.

### 1. Build and start all services

Navigate to the project root and run:

```bash
cd docker
docker compose up --build
```

> Use `-d` to run in detached (background) mode:
> ```bash
> docker compose up --build -d
> ```

### 2. Access the application

Open your browser and go to:

```
http://localhost
```

All API calls are routed through Nginx at `http://localhost/api`.

### 3. Stop the application

```bash
docker compose down
```

To also remove persisted database volumes:

```bash
docker compose down -v
```

---

## Running Locally Without Docker (Development)

Run each service individually in separate terminal windows.

### Prerequisites

- MongoDB running locally on port **27017**
- Redis running locally on port **6379**

Update your `.env` so the service URLs point to `localhost`:

```env
MONGO_URI=mongodb://localhost:27017/hopefinder
REDIS_URL=redis://:changeme@localhost:6379
```

---

### 1. Install dependencies for all services

From the project root, run:

```bash
# Auth Service
cd services/auth-service && npm install && cd ../..

# Profile Service
cd services/profile-service && npm install && cd ../..

# Matching Service
cd services/matching-service && npm install && cd ../..

# Integration Service
cd services/integration-service && npm install && cd ../..

# Notification Service
cd services/notification-service && npm install && cd ../..

# Export Service
cd services/export-service && npm install && cd ../..

# Frontend Client
cd client && npm install && cd ..
```

---

### 2. Start each service (open a new terminal per service)

**Auth Service** (port 4001)
```bash
cd services/auth-service
npm run dev
```

**Profile Service** (port 4002)
```bash
cd services/profile-service
npm run dev
```

**Matching Service** (port 4003)
```bash
cd services/matching-service
npm run dev
```

**Integration Service** (port 4004)
```bash
cd services/integration-service
npm run dev
```

**Notification Service** (port 4005)
```bash
cd services/notification-service
npm run dev
```

**Export Service** (port 4006)
```bash
cd services/export-service
npm run dev
```

**Frontend Client** (port 5173)
```bash
cd client
npm run dev
```

The client will be available at `http://localhost:5173`.

---

## Running Tests

Each service has its own test suite:

```bash
cd services/auth-service
npm test
```

For the frontend:

```bash
cd client
npm run lint
```

---

## Useful Docker Commands

| Task                            | Command                                           |
|---------------------------------|---------------------------------------------------|
| View running containers         | `docker compose ps`                               |
| Tail logs for all services      | `docker compose logs -f`                          |
| Tail logs for a specific service| `docker compose logs -f auth-service`             |
| Rebuild a single service        | `docker compose up --build auth-service`          |
| Open a shell in a container     | `docker exec -it hopefinder-auth sh`              |
| Stop all containers             | `docker compose down`                             |
| Stop and remove volumes         | `docker compose down -v`                          |

> All `docker compose` commands should be run from the `docker/` directory.

---

## Project Structure

```
HopeFinder/
├── client/                  # React + Vite frontend
├── docker/
│   ├── docker-compose.yml   # Orchestration for all services
│   ├── Dockerfile.client    # Client Docker image
│   ├── Dockerfile.service   # Shared service Docker image
│   └── nginx/               # Nginx configuration
├── services/
│   ├── auth-service/        # Authentication & JWT (port 4001)
│   ├── profile-service/     # User profiles (port 4002)
│   ├── matching-service/    # Trial matching logic (port 4003)
│   ├── integration-service/ # External API integrations (port 4004)
│   ├── notification-service/# Notifications & scheduling (port 4005)
│   └── export-service/      # Data export (port 4006)
├── shared/
│   ├── middleware/          # Shared Express middleware (auth, etc.)
│   ├── models/              # Shared Mongoose models
│   └── utils/               # Shared utilities
├── .env.example             # Environment variable template
└── README.md
```


docker compose -f docker/docker-compose.yml --env-file .env up --build
