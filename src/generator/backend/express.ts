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
  const sqlDbs = ['postgresql', 'mysql', 'mariadb', 'sqlite', 'sqlserver'];
  if (sqlDbs.includes(config.database)) {
    envContent += `DB_HOST=localhost
DB_PORT=${config.database === 'postgresql' ? '5432' : config.database === 'mysql' || config.database === 'mariadb' ? '3306' : '1433'}
DB_USER=username
DB_PASSWORD=password
DB_NAME=${config.projectName}_db
`;
  } else if (config.database === 'mongodb') {
    envContent += `MONGODB_URI=mongodb://localhost:27017/${config.projectName}_db
`;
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

  if (config.features.caching && config.database === 'redis') {
    envContent += `
# Redis (Cache)
REDIS_HOST=localhost
REDIS_PORT=6379
`;
  }

  await fs.writeFile(path.join(backendPath, '.env.example'), envContent);
  await fs.writeFile(path.join(backendPath, '.env'), envContent);
}

