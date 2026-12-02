# AccessBridge AI — Production image (Express API)
# Build context is ./backend:
#   docker build -t accessbridge-api ./backend
# NOTE: verified in Phase 4 via docker-compose (see SECURITY.md).

FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY tsconfig*.json ./
COPY src ./src
RUN npm run build

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production
# su-exec: drop privileges after chowning the uploads volume (root-owned
# docker volumes are not writable by the `node` user otherwise).
RUN apk add --no-cache su-exec
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY migrations ./migrations
COPY docker-entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
# JWT_SECRET is REQUIRED in production — pass at run time.
EXPOSE 4000
ENTRYPOINT ["/entrypoint.sh"]
