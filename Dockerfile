# Stage 1: Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build the application
RUN npm run build

# Stage 2: Runtime stage
FROM node:18-alpine AS runtime

WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextgentra -u 1001

# Copy built application from builder stage
COPY --from=builder --chown=nextgentra:nodejs /app/dist ./dist
COPY --from=builder --chown=nextgentra:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextgentra:nodejs /app/package*.json ./
COPY --from=builder --chown=nextgentra:nodejs /app/prisma ./prisma

# Switch to non-root user
USER nextgentra

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Start the application
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main.js"]