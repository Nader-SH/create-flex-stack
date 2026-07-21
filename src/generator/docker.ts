import { ProjectConfig } from '../types';
import * as fs from 'fs-extra';
import * as path from 'path';

export async function generateDockerFiles(config: ProjectConfig): Promise<void> {
  const rootPath = path.join(process.cwd(), config.projectName);
  
  // Generate docker-compose.yml
  await generateDockerCompose(config, rootPath);

  // Generate Dockerfiles
  await generateBackendDockerfile(config, rootPath);
  
  if (config.frontend) {
    await generateFrontendDockerfile(config, rootPath);
  }
}

async function generateDockerCompose(config: ProjectConfig, rootPath: string): Promise<void> {
  const sqlDbs = ['postgresql', 'mysql', 'mariadb'];
  const isSQL = sqlDbs.includes(config.database);
  const isMongoDB = config.database === 'mongodb';
  const isRedis = config.database === 'redis' || config.features.caching;

  let dbService = '';
  let dbPort = '';
  let dbEnv = '';

  if (isSQL) {
    const dbImage = config.database === 'postgresql' 
      ? 'postgres:15-alpine'
      : config.database === 'mysql' || config.database === 'mariadb'
      ? 'mysql:8.0'
      : 'postgres:15-alpine';
    
    dbPort = config.database === 'postgresql' ? '5432' : '3306';
    
    dbService = `  ${config.database}:
    image: ${dbImage}
    container_name: ${config.projectName}-${config.database}
    environment:
      POSTGRES_USER: \${DB_USER:-admin}
      POSTGRES_PASSWORD: \${DB_PASSWORD:-password}
      POSTGRES_DB: \${DB_NAME:-${config.projectName}_db}
      ${config.database === 'mysql' || config.database === 'mariadb' ? `MYSQL_ROOT_PASSWORD: \${DB_PASSWORD:-password}
      MYSQL_DATABASE: \${DB_NAME:-${config.projectName}_db}
      MYSQL_USER: \${DB_USER:-admin}
      MYSQL_PASSWORD: \${DB_PASSWORD:-password}` : ''}
    ports:
      - "\${DB_PORT:-${dbPort}}:${dbPort}"
    volumes:
      - ${config.database}_data:/var/lib/${config.database === 'postgresql' ? 'postgresql' : 'mysql'}/data
    healthcheck:
      test: ["CMD-SHELL", "${config.database === 'postgresql' ? 'pg_isready -U admin' : 'mysqladmin ping -h localhost'}" ]
      interval: 10s
      timeout: 5s
      retries: 5
`;

    dbEnv = `      DB_HOST: ${config.database}
      DB_PORT: ${dbPort}
      DB_USER: \${DB_USER:-admin}
      DB_PASSWORD: \${DB_PASSWORD:-password}
      DB_NAME: \${DB_NAME:-${config.projectName}_db}`;

    // Prisma reads DATABASE_URL. Inside the compose network the host is the DB
    // service name (not localhost), so provide a container-correct URL here.
    if (config.orm === 'prisma') {
      const scheme =
        config.database === 'mysql' || config.database === 'mariadb' ? 'mysql' : 'postgresql';
      const suffix = scheme === 'postgresql' ? '?schema=public' : '';
      dbEnv += `
      DATABASE_URL: ${scheme}://\${DB_USER:-admin}:\${DB_PASSWORD:-password}@${config.database}:${dbPort}/\${DB_NAME:-${config.projectName}_db}${suffix}`;
    }
  } else if (isMongoDB) {
    dbService = `  mongodb:
    image: mongo:7
    container_name: ${config.projectName}-mongodb
    environment:
      MONGO_INITDB_ROOT_USERNAME: \${DB_USER:-admin}
      MONGO_INITDB_ROOT_PASSWORD: \${DB_PASSWORD:-password}
      MONGO_INITDB_DATABASE: \${DB_NAME:-${config.projectName}_db}
    ports:
      - "\${DB_PORT:-27017}:27017"
    volumes:
      - mongodb_data:/data/db
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
      interval: 10s
      timeout: 5s
      retries: 5
`;

    dbEnv = `      MONGODB_URI: mongodb://\${DB_USER:-admin}:\${DB_PASSWORD:-password}@mongodb:27017/\${DB_NAME:-${config.projectName}_db}?authSource=admin`;
  }

  let redisService = '';
  if (isRedis || config.features.caching) {
    redisService = `  redis:
    image: redis:7-alpine
    container_name: ${config.projectName}-redis
    ports:
      - "\${REDIS_PORT:-6379}:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
`;

    if (!dbEnv) {
      dbEnv = `      REDIS_HOST: redis
      REDIS_PORT: 6379`;
    } else {
      dbEnv += `
      REDIS_HOST: redis
      REDIS_PORT: 6379`;
    }
  }

  const dockerCompose = `version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: ${config.projectName}-backend
    ports:
      - "\${BACKEND_PORT:-3000}:3000"
    environment:
      NODE_ENV: \${NODE_ENV:-development}
      PORT: 3000
${dbEnv}
      JWT_SECRET: \${JWT_SECRET:-your_jwt_secret}
      JWT_EXPIRES_IN: \${JWT_EXPIRES_IN:-1d}
      JWT_REFRESH_SECRET: \${JWT_REFRESH_SECRET:-your_refresh_secret}
      JWT_REFRESH_EXPIRES_IN: \${JWT_REFRESH_EXPIRES_IN:-7d}
      API_URL: http://localhost:3000
    volumes:
      - ./backend:/app
      - /app/node_modules
    depends_on:
${isSQL || isMongoDB ? `      - ${isSQL ? config.database : 'mongodb'}\n` : ''}${isRedis || config.features.caching ? `      - redis\n` : ''}    restart: unless-stopped
${config.frontend ? `
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: ${config.projectName}-frontend
    ports:
      - "\${FRONTEND_PORT:-3001}:3001"
    environment:
      - NODE_ENV=\${NODE_ENV:-development}
      - REACT_APP_API_URL=\${REACT_APP_API_URL:-http://localhost:3000}
    volumes:
      - ./frontend:/app
      - /app/node_modules
    depends_on:
      - backend
    restart: unless-stopped
` : ''}${dbService}${redisService}
volumes:
${isSQL ? `  ${config.database}_data:\n` : ''}${isMongoDB ? `  mongodb_data:\n` : ''}${isRedis || config.features.caching ? `  redis_data:\n` : ''}
`;

  await fs.writeFile(path.join(rootPath, 'docker-compose.yml'), dockerCompose);
}

async function generateBackendDockerfile(config: ProjectConfig, rootPath: string): Promise<void> {
  const backendPath = path.join(rootPath, 'backend');
  await fs.ensureDir(backendPath);

  const dockerfile = `FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY src ./src

# Build application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Copy built application from builder
COPY --from=builder /app/dist ./dist

# Expose port
EXPOSE 3000

# Start application
CMD ["node", "dist/server.js"]
`;

  await fs.writeFile(path.join(backendPath, 'Dockerfile'), dockerfile);
}

async function generateFrontendDockerfile(config: ProjectConfig, rootPath: string): Promise<void> {
  if (!config.frontend) return;

  const frontendPath = path.join(rootPath, 'frontend');
  await fs.ensureDir(frontendPath);

  let dockerfile = '';

  if (config.frontend === 'nextjs') {
    dockerfile = `FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
`;
  } else if (config.frontend === 'nuxt3') {
    dockerfile = `FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
`;
  } else {
    dockerfile = `FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
`;
  }

  await fs.writeFile(path.join(frontendPath, 'Dockerfile'), dockerfile);
}

