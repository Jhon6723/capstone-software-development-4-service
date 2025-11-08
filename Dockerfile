# Stage 1: Builder
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files and install all dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of the application source code
COPY . .

# Stage 2: Production image
FROM node:18-alpine AS runner

# Set working directory
WORKDIR /app

# Create uploads directory and set permissions
RUN mkdir -p uploads/products && chown -R node:node uploads

# Copy only production dependencies from builder stage
COPY --from=builder /app/package*.json ./
RUN npm install --production

# Copy source code from builder stage
COPY --from=builder /app ./

# Set proper ownership
USER node

# Expose the application port
EXPOSE 3000

# Start the server
CMD ["npm", "start"]
