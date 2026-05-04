# HopeFinder

HopeFinder is a distributed clinical trial matching platform designed to help patients, caregivers, and clinicians discover the most relevant trials for a patient profile. The system combines a React frontend with Node.js microservices, backed by MongoDB and Redis, to deliver personalized trial ranking using a TOPSIS-based decision model.

## Repository structure

- `client/` — React + Vite frontend application
- `services/` — backend microservices
  - `auth-service`
  - `profile-service`
  - `trial-service`
  - `notification-service`
  - `definition-service`
  - `watchlist-service`
  - `export-service`
  - `scan-service`
  - `admin-service`
- `docker/` — Docker Compose orchestration for local development
- `.gitlab-ci.yml` — CI pipeline configuration
- `package.json` — root workspace scripts for service orchestration

## Key features

- Patient profile and preference management
- Clinical trial discovery and personalized ranking
- Saved watchlist and notification support
- Trial data export for doctor review
- Admin user management and monitoring
- Docker Compose and GitLab CI integration

## Prerequisites

- Node.js 20+
- npm 10+
- Docker Engine
- Docker Compose
- A `.env` file in the repository root with environment variables for MongoDB, Redis, service secrets, and deployment targets

## Local development

### Backend services

From the repository root:

```bash
npm install
npm run dev
```

This command uses `concurrently` to launch all backend services under `services/*`.

### Frontend

Open a second terminal and run:

```bash
cd client
npm install
npm run dev
```

The React UI runs independently from the backend services.

### Service-specific commands

Each service has its own package configuration. To install dependencies or run tasks for a single service:

```bash
cd services/<service-name>
npm install
npm run lint
npm test
```

Replace `<service-name>` with one of the service folders listed above.

## Running with Docker Compose

### Local Development (Microservices Mode)

For local development with separate containers for each service:

```bash
docker compose -f docker/docker-compose.yml up --build
```

To stop and remove containers:

```bash
docker compose -f docker/docker-compose.yml down
```

Access the application at `http://localhost`

### Production (Single Container Mode)

For production deployment with a single monolithic container:

```bash
docker compose -f docker-compose.yml up --build
```

This builds a single container with all services managed by supervisord and nginx.

## Testing

The root project includes a test helper that runs the trial service tests:

```bash
npm test
```

Use service-local test commands for additional coverage.

## Deployment

Deployment is managed through GitLab CI with `.gitlab-ci.yml`. The pipeline includes:

1. **Lint** - Runs ESLint on all services in parallel
2. **Test** - Runs TOPSIS-based trial matching tests (mandatory)
3. **Build** - Builds and pushes Docker image to GitLab registry
4. **Deploy** - Deploys to production server (manual trigger on main branch)

### GitLab CI/CD Variables Required

| Variable | Description |
|----------|-------------|
| `CI_REGISTRY_USER` | Container registry username |
| `CI_REGISTRY_PASSWORD` | Container registry password/token |
| `CI_REGISTRY` | Registry URL (e.g., registry.gitlab.com) |
| `CI_REGISTRY_IMAGE` | Full image path (e.g., registry.gitlab.com/group/project) |
| `CI_API_PORT` | Port for production deployment (e.g., 8080) |

### Production Architecture

The production deployment uses a **single-container architecture**:
- All services run inside one Docker container managed by supervisord
- Nginx routes requests to localhost services
- MongoDB and Redis run as separate services
- Benefits: simpler deployment, lower resource overhead

### Local Development Architecture

The local setup uses a **microservices architecture**:
- Each service runs in its own container
- Nginx routes requests to Docker service names
- Benefits: easier debugging, independent scaling

### Environment Files

- Copy `.env.example` to `.env` and configure for your environment
- For production, update JWT secrets and service keys
- Docker-specific variables are in `docker/.env`

## Architecture overview

### Directory Structure

- `client/` — React + Vite frontend application
- `services/` — 9 Node.js Express microservices (auth, profile, trial, notification, definition, watchlist, export, scan, admin)
- `docker/` — Local development configuration
  - `docker-compose.yml` — Microservices mode (individual containers)
  - `nginx/nginx.conf` — Development nginx config (uses Docker service names)
  - `nginx/nginx-production.conf` — Production nginx config (uses localhost)
  - `supervisord.conf` — Process manager for single-container production mode
- `docker-compose.yml` — Root production compose (single monolithic container)
- `docker-compose.cicd.yml` — CI/CD overlay for production image
- `.gitlab-ci.yml` — GitLab CI/CD pipeline configuration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Install dependencies for the relevant service or client
4. Run lint and tests locally
5. Submit a merge request

### Recommended commands

```bash
cd client
npm run lint

cd services/<service-name>
npm run lint
npm test
```

## License

This repository is published under the `ISC` license.





