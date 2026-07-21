import { ProjectConfig } from '../../types';
import * as fs from 'fs-extra';
import * as path from 'path';
import { generateDatabaseConfig, generateValidationLayer } from './shared';
import {
  generateExpressPackageJson,
  generateExpressServer,
  generateSwaggerConfig,
  generateExpressController,
  generateExpressModal,
  generateExpressView,
  generateExpressRoutes,
  generateExpressMiddleware,
} from './templates';

export async function generateExpressBackend(config: ProjectConfig, backendPath: string): Promise<void> {
  // Create directory structure
  const srcPath = path.join(backendPath, 'src');
  const dirs = [
    path.join(srcPath, 'controller'),
    path.join(srcPath, 'modal'),
    path.join(srcPath, 'view'),
    path.join(srcPath, 'routes'),
    path.join(srcPath, 'middleware'),
    path.join(srcPath, 'config'),
    path.join(srcPath, 'utils'),
  ];

  for (const dir of dirs) {
    await fs.ensureDir(dir);
  }

  // Generate package.json
  const packageJson = generateExpressPackageJson(config);
  await fs.writeFile(path.join(backendPath, 'package.json'), JSON.stringify(packageJson, null, 2));

  // Generate tsconfig.json
  await generateTSConfig(backendPath);

  // Generate .env.example
  await generateEnvExample(config, backendPath);

  // Generate server.ts
  const serverContent = generateExpressServer(config);
  await fs.writeFile(path.join(srcPath, 'server.ts'), serverContent);

  // Generate database config
  await generateDatabaseConfig(config, backendPath);

  // Generate validation layer
  await generateValidationLayer(config, backendPath);

  // Generate middleware
  await generateExpressMiddleware(config, srcPath);

  // Generate Swagger if enabled
  if (config.swagger) {
    const swaggerContent = generateSwaggerConfig('express');
    await fs.writeFile(path.join(srcPath, 'config', 'swagger.ts'), swaggerContent);
  }

  // Generate modules
  if (config.modules.user) {
    await generateUserModule(config, srcPath, 'express');
  }

  if (config.modules.auth) {
    await generateAuthModule(config, srcPath, 'express');
  }

  // Generate additional features
  if (config.features.fileUpload) {
    await generateFileUploadModule(config, srcPath);
  }

  if (config.features.rateLimiting) {
    await generateRateLimiting(config, srcPath);
  }

  if (config.features.caching && config.database === 'redis') {
    await generateRedisCache(config, srcPath);
  }

  if (config.features.rbac) {
    await generateRBAC(config, srcPath);
  }

  // Generate testing setup
  if (config.testing) {
    await generateTestingSetup(config, backendPath);
  }

  // Generate database setup guide
  await generateDatabaseSetupGuide(config, backendPath);
}

async function generateUserModule(config: ProjectConfig, srcPath: string, backend: string): Promise<void> {
  const controllerContent = generateExpressController(config, 'user');
  const modalContent = generateExpressModal(config, 'user');
  const viewContent = generateExpressView(config, 'user');
  const routesContent = generateExpressRoutes(config, 'user');

  await fs.writeFile(path.join(srcPath, 'controller', 'user.controller.ts'), controllerContent);
  await fs.writeFile(path.join(srcPath, 'modal', 'user.modal.ts'), modalContent);
  await fs.writeFile(path.join(srcPath, 'view', 'user.view.ts'), viewContent);
  await fs.writeFile(path.join(srcPath, 'routes', 'user.routes.ts'), routesContent);
}

async function generateAuthModule(config: ProjectConfig, srcPath: string, backend: string): Promise<void> {
  const controllerContent = generateExpressController(config, 'auth');
  const modalContent = generateExpressModal(config, 'auth');
  const viewContent = generateExpressView(config, 'auth');
  const routesContent = generateExpressRoutes(config, 'auth');

  await fs.writeFile(path.join(srcPath, 'controller', 'auth.controller.ts'), controllerContent);
  await fs.writeFile(path.join(srcPath, 'modal', 'auth.modal.ts'), modalContent);
  await fs.writeFile(path.join(srcPath, 'view', 'auth.view.ts'), viewContent);
  await fs.writeFile(path.join(srcPath, 'routes', 'auth.routes.ts'), routesContent);
}

async function generateFileUploadModule(config: ProjectConfig, srcPath: string): Promise<void> {
  const uploadModal = `import multer from 'multer';
import path from 'path';
import fs from 'fs-extra';

const uploadDir = path.join(process.cwd(), 'uploads');

// Ensure upload directory exists
fs.ensureDirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});
`;

  await fs.writeFile(path.join(srcPath, 'modal', 'upload.modal.ts'), uploadModal);
}

async function generateRateLimiting(config: ProjectConfig, srcPath: string): Promise<void> {
  const rateLimitContent = `import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many login attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
`;

  await fs.writeFile(path.join(srcPath, 'middleware', 'rateLimit.ts'), rateLimitContent);
}

async function generateRedisCache(config: ProjectConfig, srcPath: string): Promise<void> {
  const redisContent = `import Redis from 'ioredis';

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
});

redis.on('connect', () => {
  console.log('Redis connected');
});

redis.on('error', (err) => {
  console.error('Redis connection error:', err);
});

export default redis;

export const cacheMiddleware = (ttl: number = 3600) => {
  return async (req: any, res: any, next: any) => {
    const key = req.originalUrl || req.url;
    
    try {
      const cached = await redis.get(key);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
      
      res.sendResponse = res.json;
      res.json = (body: any) => {
        redis.setex(key, ttl, JSON.stringify(body));
        res.sendResponse(body);
      };
      
      next();
    } catch (error) {
      next();
    }
  };
};
`;

  await fs.writeFile(path.join(srcPath, 'config', 'redis.ts'), redisContent);
}

async function generateRBAC(config: ProjectConfig, srcPath: string): Promise<void> {
  const rbacContent = `export enum Role {
  ADMIN = 'admin',
  USER = 'user',
  MODERATOR = 'moderator',
}

export enum Permission {
  READ_USER = 'read:user',
  WRITE_USER = 'write:user',
  DELETE_USER = 'delete:user',
  READ_ADMIN = 'read:admin',
  WRITE_ADMIN = 'write:admin',
}

export const rolePermissions: Record<Role, Permission[]> = {
  [Role.ADMIN]: [
    Permission.READ_USER,
    Permission.WRITE_USER,
    Permission.DELETE_USER,
    Permission.READ_ADMIN,
    Permission.WRITE_ADMIN,
  ],
  [Role.MODERATOR]: [Permission.READ_USER, Permission.WRITE_USER],
  [Role.USER]: [Permission.READ_USER],
};

export const checkPermission = (userRole: Role, permission: Permission): boolean => {
  return rolePermissions[userRole]?.includes(permission) || false;
};

export const requirePermission = (permission: Permission) => {
  return (req: any, res: any, next: any) => {
    const user = req.user;
    if (!user || !checkPermission(user.role, permission)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }
    next();
  };
};

export const requireRole = (...roles: Role[]) => {
  return (req: any, res: any, next: any) => {
    const user = req.user;
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient role' });
    }
    next();
  };
};
`;

  await fs.writeFile(path.join(srcPath, 'middleware', 'rbac.ts'), rbacContent);
}

async function generateTestingSetup(config: ProjectConfig, backendPath: string): Promise<void> {
  const testDir = path.join(backendPath, 'tests');
  await fs.ensureDir(testDir);

  let testConfig = '';
  if (config.testing === 'jest') {
    testConfig = `module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.d.ts'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
};
`;
    await fs.writeFile(path.join(backendPath, 'jest.config.js'), testConfig);

    const testExample = `import request from 'supertest';
import app from '../src/server';

describe('User API', () => {
  it('should create a new user', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });
    
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
  });
});
`;
    await fs.writeFile(path.join(testDir, 'user.test.ts'), testExample);
  }
}

async function generateTSConfig(backendPath: string): Promise<void> {
  const tsconfig = {
    compilerOptions: {
      target: 'ES2020',
      module: 'commonjs',
      lib: ['ES2020'],
      outDir: './dist',
      rootDir: './src',
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      resolveJsonModule: true,
      moduleResolution: 'node',
      declaration: true,
      declarationMap: true,
      sourceMap: true,
    },
    include: ['src/**/*'],
    exclude: ['node_modules', 'dist', 'tests'],
  };

  await fs.writeFile(path.join(backendPath, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));
}

async function generateEnvExample(config: ProjectConfig, backendPath: string): Promise<void> {
  let envContent = `# Server
PORT=3000
NODE_ENV=development

# Database
`;

  // Database env vars
  const serverSqlDbs = ['postgresql', 'mysql', 'mariadb', 'sqlserver'];
  if (config.database === 'sqlite') {
    // SQLite is file-based: no host/port/credentials, just a file path.
    envContent += `DATABASE_URL="file:./dev.db"
`;
  } else if (serverSqlDbs.includes(config.database)) {
    envContent += `DB_HOST=localhost
DB_PORT=${config.database === 'postgresql' ? '5432' : config.database === 'mysql' || config.database === 'mariadb' ? '3306' : '1433'}
DB_USER=username
DB_PASSWORD=password
DB_NAME=${config.projectName}_db
`;
    // Add DATABASE_URL for Prisma
    if (config.orm === 'prisma') {
      const dbUrl = config.database === 'postgresql'
        ? `postgresql://username:password@localhost:5432/${config.projectName}_db?schema=public`
        : config.database === 'mysql' || config.database === 'mariadb'
        ? `mysql://username:password@localhost:3306/${config.projectName}_db`
        : `sqlserver://username:password@localhost:1433/${config.projectName}_db`;
      envContent += `DATABASE_URL="${dbUrl}"
`;
    }
  } else if (config.database === 'mongodb') {
    envContent += `MONGODB_URI=mongodb://localhost:27017/${config.projectName}_db
`;
    // Add DATABASE_URL for Prisma with MongoDB (Prisma needs the full URI)
    if (config.orm === 'prisma') {
      envContent += `DATABASE_URL="mongodb://localhost:27017/${config.projectName}_db"
`;
    }
  } else if (config.database === 'redis') {
    envContent += `REDIS_HOST=localhost
REDIS_PORT=6379
`;
  }

  // JWT
  if (config.modules.auth) {
    envContent += `
# JWT
JWT_SECRET=your_jwt_secret_change_this_in_production
JWT_EXPIRES_IN=1d
JWT_REFRESH_SECRET=your_refresh_secret_change_this_in_production
JWT_REFRESH_EXPIRES_IN=7d
`;
  }

  envContent += `
# API
API_URL=http://localhost:3000
`;

  // Redis-as-cache alongside a different primary DB. When Redis *is* the
  // primary DB the vars are already emitted above, so guard against duplication.
  if (config.features.caching && config.database !== 'redis') {
    envContent += `
# Redis (Cache)
REDIS_HOST=localhost
REDIS_PORT=6379
`;
  }

  await fs.writeFile(path.join(backendPath, '.env.example'), envContent);
  await fs.writeFile(path.join(backendPath, '.env'), envContent);
}

async function generateDatabaseSetupGuide(config: ProjectConfig, backendPath: string): Promise<void> {
  const db = config.database.toLowerCase();
  const orm = config.orm.toLowerCase();
  
  let guide = `# Database Setup Guide

This guide will help you connect your backend to the ${config.database} database using ${config.orm}.

## 📋 Prerequisites

1. ✅ All packages installed (\`npm install\`)
2. ✅ Database server installed and running
3. ✅ Database credentials ready

## 🔧 Step-by-Step Setup

### Step 1: Install and Start Database

`;

  // Database-specific setup instructions
  if (db === 'postgresql') {
    guide += `#### Option 1: Using Docker (Recommended)
\`\`\`bash
docker run --name postgres-${config.projectName} \\
  -e POSTGRES_USER=username \\
  -e POSTGRES_PASSWORD=password \\
  -e POSTGRES_DB=${config.projectName}_db \\
  -p 5432:5432 \\
  -d postgres:latest
\`\`\`

#### Option 2: Local Installation
1. Install PostgreSQL from https://www.postgresql.org/download/
2. Create a database:
   \`\`\`sql
   CREATE DATABASE ${config.projectName}_db;
   \`\`\`

`;
  } else if (db === 'mysql' || db === 'mariadb') {
    guide += `#### Option 1: Using Docker (Recommended)
\`\`\`bash
docker run --name ${db}-${config.projectName} \\
  -e MYSQL_ROOT_PASSWORD=root \\
  -e MYSQL_DATABASE=${config.projectName}_db \\
  -e MYSQL_USER=username \\
  -e MYSQL_PASSWORD=password \\
  -p 3306:3306 \\
  -d ${db === 'mysql' ? 'mysql:latest' : 'mariadb:latest'}
\`\`\`

#### Option 2: Local Installation
1. Install ${db === 'mysql' ? 'MySQL' : 'MariaDB'} from https://www.mysql.com/downloads/ or https://mariadb.org/download/
2. Create a database:
   \`\`\`sql
   CREATE DATABASE ${config.projectName}_db;
   \`\`\`

`;
  } else if (db === 'sqlite') {
    guide += `#### SQLite Setup
SQLite doesn't require a separate server. The database file will be created automatically when you run migrations.

`;
  } else if (db === 'mongodb') {
    guide += `#### Option 1: Using Docker (Recommended)
\`\`\`bash
docker run --name mongodb-${config.projectName} \\
  -e MONGO_INITDB_ROOT_USERNAME=admin \\
  -e MONGO_INITDB_ROOT_PASSWORD=admin \\
  -e MONGO_INITDB_DATABASE=${config.projectName}_db \\
  -p 27017:27017 \\
  -d mongo:latest
\`\`\`

#### Option 2: Local Installation
1. Install MongoDB from https://www.mongodb.com/try/download/community
2. Start MongoDB service

`;
  }

  guide += `### Step 2: Update Environment Variables

1. Open the \`.env\` file in the backend directory
2. Update the database connection details:

`;

  if (orm === 'prisma') {
    if (db === 'postgresql') {
      guide += `\`\`\`
DATABASE_URL="postgresql://username:password@localhost:5432/${config.projectName}_db?schema=public"
\`\`\`

**Important:** Replace \`username\`, \`password\` with your actual database credentials.

`;
    } else if (db === 'mysql' || db === 'mariadb') {
      guide += `\`\`\`
DATABASE_URL="mysql://username:password@localhost:3306/${config.projectName}_db"
\`\`\`

**Important:** Replace \`username\`, \`password\` with your actual database credentials.

`;
    } else if (db === 'sqlite') {
      guide += `\`\`\`
DATABASE_URL="file:./dev.db"
\`\`\`

`;
    } else if (db === 'mongodb') {
      guide += `\`\`\`
DATABASE_URL="${config.projectName}_db"
MONGODB_URI="mongodb://admin:admin@localhost:27017/${config.projectName}_db?authSource=admin"
\`\`\`

**Important:** Replace \`admin\`, \`admin\` with your actual MongoDB credentials.

`;
    }
  } else {
    guide += `\`\`\`
DB_HOST=localhost
DB_PORT=${db === 'postgresql' ? '5432' : db === 'mysql' || db === 'mariadb' ? '3306' : '1433'}
DB_USER=username
DB_PASSWORD=password
DB_NAME=${config.projectName}_db
\`\`\`

**Important:** Replace \`username\`, \`password\` with your actual database credentials.

`;
    if (db === 'mongodb') {
      guide += `For MongoDB, also update:
\`\`\`
MONGODB_URI="mongodb://admin:admin@localhost:27017/${config.projectName}_db?authSource=admin"
\`\`\`

`;
    }
  }

  guide += `### Step 3: Run Database Migrations

`;

  if (orm === 'prisma') {
    guide += `\`\`\`bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio to view your database
npx prisma studio
\`\`\`

`;
  } else if (orm === 'typeorm') {
    guide += `\`\`\`bash
# TypeORM will auto-sync in development mode
# For production, create migrations:
npm run typeorm migration:generate -- -n InitialMigration
npm run typeorm migration:run
\`\`\`

`;
  } else if (orm === 'sequelize') {
    guide += `\`\`\`bash
# Create and run migrations
npx sequelize-cli db:migrate
\`\`\`

`;
  } else if (orm === 'mongoose') {
    guide += `\`\`\`bash
# Mongoose will connect automatically when the server starts
# No migrations needed - MongoDB is schema-less
\`\`\`

`;
  } else {
    guide += `\`\`\`bash
# Follow the ${config.orm} documentation for migration setup
\`\`\`

`;
  }

  guide += `### Step 4: Test Database Connection

Start your development server:

\`\`\`bash
npm run dev
\`\`\`

You should see:
- ✅ Database connected successfully
- 🚀 Server running on http://localhost:3000

If you see an error, check:
1. Database server is running
2. Database credentials in \`.env\` are correct
3. Database name exists
4. Port number matches your database server

## 🐛 Troubleshooting

### Error: "Connection refused"
- Make sure your database server is running
- Check if the port number is correct
- Verify firewall settings

### Error: "Authentication failed"
- Double-check username and password in \`.env\`
- For PostgreSQL: Check \`pg_hba.conf\` settings
- For MySQL: Verify user has proper permissions

### Error: "Database does not exist"
- Create the database manually:
  \`\`\`sql
  CREATE DATABASE ${config.projectName}_db;
  \`\`\`

### Prisma: "Can't reach database server"
- Verify \`DATABASE_URL\` format is correct
- For PostgreSQL: Format should be \`postgresql://user:password@host:port/database?schema=public\`
- For MySQL: Format should be \`mysql://user:password@host:port/database\`

## 📚 Additional Resources

- ${config.orm === 'prisma' ? 'Prisma Docs: https://www.prisma.io/docs' : ''}
- ${config.orm === 'mongoose' ? 'Mongoose Docs: https://mongoosejs.com/docs' : ''}
- ${config.orm === 'typeorm' ? 'TypeORM Docs: https://typeorm.io/' : ''}
- ${config.orm === 'sequelize' ? 'Sequelize Docs: https://sequelize.org/docs/v6/' : ''}
`;

  await fs.writeFile(path.join(backendPath, 'DATABASE_SETUP.md'), guide);
}

