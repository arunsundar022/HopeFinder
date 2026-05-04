FROM node:20-alpine

# Install nginx and supervisor
RUN apk add --no-cache nginx supervisor

# Create directories
RUN mkdir -p /app /var/log/supervisor /var/cache/nginx /var/run/nginx /var/www/html

# Copy supervisor config
COPY docker/supervisord.conf /etc/supervisord.conf

# Build client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci --silent
COPY client/ .
RUN npm run build

# Copy client build to nginx
RUN cp -r dist/* /var/www/html/

# Copy nginx config (production uses localhost upstreams)
COPY docker/nginx/nginx-production.conf /etc/nginx/nginx.conf

# Copy all services
WORKDIR /app
COPY services/ ./services/

# Install dependencies for all services
RUN for service in services/*; do \
    if [ -d "$service" ] && [ -f "$service/package.json" ]; then \
        cd "$service" && npm ci --silent && cd /app; \
    fi; \
done

# Copy .env if exists
COPY .env* ./

# Expose port
EXPOSE 80

# Start supervisor
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisord.conf"]