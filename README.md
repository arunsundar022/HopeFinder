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

The repository includes a local compose setup under `docker/docker-compose.yml`.

From the repository root:

```bash
docker compose -f docker/docker-compose.yml up --build
```

To stop and remove containers:

```bash
docker compose -f docker/docker-compose.yml down
```

## Testing

The root project includes a test helper that runs the trial service tests:

```bash
npm test
```

Use service-local test commands for additional coverage.

## Deployment

Deployment is managed through GitLab CI with `.gitlab-ci.yml`. The pipeline includes lint, test, build, and deploy stages.

For production deployment, ensure the following environment variables are configured:

- `CI_REGISTRY_USER`
- `CI_REGISTRY_PASSWORD`
- `CI_REGISTRY`
- `DEPLOY_USER`
- `DEPLOY_HOST`
- `DEPLOY_URL`

## Architecture overview

- `client/` hosts the frontend React application
- `services/` contains independent Node.js Express microservices
- `docker/` defines local runtime dependencies: MongoDB, Redis, service containers, and NGINX
- `nginx/` routes service traffic in Compose-based deployments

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





