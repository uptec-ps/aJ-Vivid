# Stage 1: Build Frontend
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package.json ./
RUN npm install
COPY frontend .
RUN npm run build

# Stage 2: Production Runtime
FROM node:18-alpine

WORKDIR /app

# Backend mit ONLY runtime dependencies
COPY backend/package.json ./backend/
WORKDIR /app/backend
RUN npm install --omit=dev

# Copy Backend Code
COPY backend .

# Copy nur Frontend-Build (nicht src/node_modules)
WORKDIR /app
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "backend/server.js"]
