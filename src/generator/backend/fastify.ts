import { ProjectConfig } from '../../types';
import * as fs from 'fs-extra';
import * as path from 'path';
import { generateDatabaseConfig, generateValidationLayer } from './shared';
import { generateExpressModal, generateExpressView } from './templates';

/**
 * Fastify backend generator.
 *
 * Follows the same VMC (View / Modal / Controller) architecture as the Express
 * generator. The Modal (business logic) and View (DTO) layers are framework
 * agnostic and reused directly from the shared templates; only the server,
 * controllers and routes are Fastify specific.
 */
export async function generateFastifyBackend(config: ProjectConfig, backendPath: string): Promise<void> {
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

  // package.json
  await fs.writeFile(
    path.join(backendPath, 'package.json'),
    JSON.stringify(generateFastifyPackageJson(config), null, 2)
  );

  // tsconfig.json
  await generateTSConfig(backendPath);

  // .env.example (+ .env)
  await generateEnvExample(config, backendPath);

  // server.ts
  await fs.writeFile(path.join(srcPath, 'server.ts'), generateFastifyServer(config));

  // Shared layers (database + validation)
  await generateDatabaseConfig(config, backendPath);
  await generateValidationLayer(config, backendPath);

  // Modules
  if (config.modules.user) {
    await fs.writeFile(
      path.join(srcPath, 'modal', 'user.modal.ts'),
      generateExpressModal(config, 'user')
    );
    await fs.writeFile(
      path.join(srcPath, 'view', 'user.view.ts'),
      generateExpressView(config, 'user')
    );
    await fs.writeFile(
      path.join(srcPath, 'controller', 'user.controller.ts'),
      generateFastifyUserController(config)
    );
    await fs.writeFile(
      path.join(srcPath, 'routes', 'user.routes.ts'),
      generateFastifyUserRoutes(config)
    );
  }

  if (config.modules.auth) {
    await fs.writeFile(
      path.join(srcPath, 'modal', 'auth.modal.ts'),
      generateExpressModal(config, 'auth')
    );
    await fs.writeFile(
      path.join(srcPath, 'view', 'auth.view.ts'),
      generateExpressView(config, 'auth')
    );
    await fs.writeFile(
      path.join(srcPath, 'controller', 'auth.controller.ts'),
      generateFastifyAuthController(config)
    );
    await fs.writeFile(
      path.join(srcPath, 'routes', 'auth.routes.ts'),
      generateFastifyAuthRoutes(config)
    );
  }

  // Testing setup
  if (config.testing === 'jest') {
    await generateTestingSetup(config, backendPath);
  }
}

function generateFastifyPackageJson(config: ProjectConfig): any {
  const dependencies: Record<string, string> = {
    fastify: '^4.26.0',
    '@fastify/cors': '^9.0.1',
    dotenv: '^16.3.1',
  };

  const devDependencies: Record<string, string> = {
    '@types/node': '^20.10.6',
    typescript: '^5.3.3',
    'ts-node': '^10.9.2',
    tsx: '^4.7.0',
  };

  if (config.orm === 'prisma') {
    dependencies['@prisma/client'] = '^5.7.1';
    devDependencies['prisma'] = '^5.7.1';
  } else if (config.orm === 'mongoose') {
    dependencies['mongoose'] = '^8.0.3';
  } else if (config.orm === 'typeorm') {
    dependencies['typeorm'] = '^0.3.17';
    if (config.database === 'postgresql') dependencies['pg'] = '^8.11.3';
    if (config.database === 'mysql' || config.database === 'mariadb') dependencies['mysql2'] = '^3.6.5';
  } else if (config.orm === 'sequelize') {
    dependencies['sequelize'] = '^6.35.2';
    if (config.database === 'postgresql') dependencies['pg'] = '^8.11.3';
    if (config.database === 'mysql' || config.database === 'mariadb') dependencies['mysql2'] = '^3.6.5';
  } else if (config.orm === 'drizzle') {
    dependencies['drizzle-orm'] = '^0.29.0';
    dependencies['pg'] = '^8.11.3';
  }

  if (config.validation === 'zod') {
    dependencies['zod'] = '^3.22.4';
  } else if (config.validation === 'yup') {
    dependencies['yup'] = '^1.4.0';
  } else if (config.validation === 'joi') {
    dependencies['joi'] = '^17.11.0';
  }

  if (config.swagger) {
    dependencies['@fastify/swagger'] = '^8.14.0';
    dependencies['@fastify/swagger-ui'] = '^3.0.0';
  }

  if (config.modules.auth) {
    // The shared auth modal signs tokens with `jsonwebtoken`; `@fastify/jwt`
    // is also registered for optional route-level auth guards.
    dependencies['@fastify/jwt'] = '^8.0.0';
    dependencies['jsonwebtoken'] = '^9.0.2';
    dependencies['bcryptjs'] = '^2.4.3';
    devDependencies['@types/jsonwebtoken'] = '^9.0.5';
    devDependencies['@types/bcryptjs'] = '^2.4.6';
  }

  if (config.features.fileUpload) {
    dependencies['@fastify/multipart'] = '^8.1.0';
  }

  if (config.features.rateLimiting) {
    dependencies['@fastify/rate-limit'] = '^9.1.0';
  }

  if (config.features.caching) {
    dependencies['ioredis'] = '^5.3.2';
  }

  if (config.testing === 'jest') {
    devDependencies['jest'] = '^29.7.0';
    devDependencies['@types/jest'] = '^29.5.11';
    devDependencies['ts-jest'] = '^29.1.1';
  }

  return {
    name: `${config.projectName}-backend`,
    version: '1.0.0',
    description: 'Backend API (Fastify)',
    main: 'dist/server.js',
    scripts: {
      dev: 'tsx watch src/server.ts',
      build: 'tsc',
      start: 'node dist/server.js',
      ...(config.orm === 'prisma' && {
        'db:generate': 'prisma generate',
        'db:migrate': 'prisma migrate dev',
        'db:studio': 'prisma studio',
      }),
      ...(config.testing === 'jest' && {
        test: 'jest',
        'test:watch': 'jest --watch',
        'test:coverage': 'jest --coverage',
      }),
    },
    dependencies,
    devDependencies,
  };
}

function generateFastifyServer(config: ProjectConfig): string {
  let dbImport = '';
  let dbInit = '';

  if (config.orm === 'mongoose') {
    dbImport = "import connectDB from './config/database';";
    dbInit = 'await connectDB();';
  } else if (config.orm === 'typeorm') {
    dbImport = "import AppDataSource from './config/database';";
    dbInit = 'await AppDataSource.initialize();';
  } else if (config.orm === 'sequelize') {
    dbImport = "import sequelize from './config/database';";
    dbInit = 'await sequelize.authenticate();';
  } else if (config.orm === 'prisma') {
    dbImport = "import prisma from './config/database';";
    dbInit = 'await prisma.$connect();';
  }

  return `import Fastify from 'fastify';
import cors from '@fastify/cors';
import dotenv from 'dotenv';
${dbImport}
${config.swagger ? "import swagger from '@fastify/swagger';\nimport swaggerUi from '@fastify/swagger-ui';" : ''}
${config.features.rateLimiting ? "import rateLimit from '@fastify/rate-limit';" : ''}
${config.modules.auth ? "import jwt from '@fastify/jwt';" : ''}
${config.modules.user ? "import userRoutes from './routes/user.routes';" : ''}
${config.modules.auth ? "import authRoutes from './routes/auth.routes';" : ''}

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;

async function buildServer() {
  const app = Fastify({ logger: true });

  await app.register(cors);
${config.features.rateLimiting ? "  await app.register(rateLimit, { max: 100, timeWindow: '15 minutes' });" : ''}
${config.modules.auth ? "  await app.register(jwt, { secret: process.env.JWT_SECRET || 'secret' });" : ''}
${config.swagger ? `  await app.register(swagger, {
    openapi: {
      info: { title: 'API Documentation', version: '1.0.0' },
    },
  });
  await app.register(swaggerUi, { routePrefix: '/docs' });` : ''}

  // Health check
  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  // Routes
${config.modules.user ? "  await app.register(userRoutes, { prefix: '/api/users' });" : ''}
${config.modules.auth ? "  await app.register(authRoutes, { prefix: '/api/auth' });" : ''}

  return app;
}

async function start() {
  const app = await buildServer();
  try {
${dbInit ? `    ${dbInit}
    app.log.info('✅ Database connected successfully');` : ''}
    await app.listen({ port: PORT, host: '0.0.0.0' });
    app.log.info(\`🚀 Server running on http://localhost:\${PORT}\`);
${config.swagger ? "    app.log.info(`📚 Swagger docs available at http://localhost:${PORT}/docs`);" : ''}
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();

export { buildServer };
`;
}

function generateFastifyUserController(config: ProjectConfig): string {
  const zodParse = config.validation === 'zod';
  return `import { FastifyRequest, FastifyReply } from 'fastify';
import * as UserModal from '../modal/user.modal';
import * as UserView from '../view/user.view';
${zodParse ? "import { createUserSchema, updateUserSchema } from '../validation';" : ''}

export const getAllUsers = async (_req: FastifyRequest, reply: FastifyReply) => {
  const users = await UserModal.findAll();
  return reply.send(UserView.toListDTO(users));
};

export const getUserById = async (
  req: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  const user = await UserModal.findById(req.params.id);
  if (!user) {
    return reply.status(404).send({ error: 'User not found' });
  }
  return reply.send(UserView.toDTO(user));
};

export const createUser = async (req: FastifyRequest, reply: FastifyReply) => {
  ${zodParse ? 'const data = createUserSchema.parse(req.body);' : 'const data = req.body as any;'}
  const user = await UserModal.create(data);
  return reply.status(201).send(UserView.toDTO(user));
};

export const updateUser = async (
  req: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  ${zodParse ? 'const data = updateUserSchema.parse(req.body);' : 'const data = req.body as any;'}
  const user = await UserModal.update(req.params.id, data);
  if (!user) {
    return reply.status(404).send({ error: 'User not found' });
  }
  return reply.send(UserView.toDTO(user));
};

export const deleteUser = async (
  req: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  const deleted = await UserModal.remove(req.params.id);
  if (!deleted) {
    return reply.status(404).send({ error: 'User not found' });
  }
  return reply.status(204).send();
};
`;
}

function generateFastifyUserRoutes(_config: ProjectConfig): string {
  return `import { FastifyInstance } from 'fastify';
import * as UserController from '../controller/user.controller';

export default async function userRoutes(app: FastifyInstance) {
  app.get('/', UserController.getAllUsers);
  app.get('/:id', UserController.getUserById);
  app.post('/', UserController.createUser);
  app.put('/:id', UserController.updateUser);
  app.delete('/:id', UserController.deleteUser);
}
`;
}

function generateFastifyAuthController(config: ProjectConfig): string {
  const zodParse = config.validation === 'zod';
  return `import { FastifyRequest, FastifyReply } from 'fastify';
import * as AuthModal from '../modal/auth.modal';
import * as AuthView from '../view/auth.view';
${zodParse ? "import { createUserSchema, loginSchema } from '../validation';" : ''}

export const register = async (req: FastifyRequest, reply: FastifyReply) => {
  ${zodParse ? 'const data = createUserSchema.parse(req.body);' : 'const data = req.body as any;'}
  const result = await AuthModal.register(data);
  return reply.status(201).send(AuthView.toAuthDTO(result));
};

export const login = async (req: FastifyRequest, reply: FastifyReply) => {
  ${zodParse ? 'const data = loginSchema.parse(req.body);' : 'const data = req.body as any;'}
  const result = await AuthModal.login(data.email, data.password);
  if (!result) {
    return reply.status(401).send({ error: 'Invalid credentials' });
  }
  return reply.send(AuthView.toAuthDTO(result));
};

export const refreshToken = async (
  req: FastifyRequest<{ Body: { refreshToken: string } }>,
  reply: FastifyReply
) => {
  const result = await AuthModal.refreshToken(req.body.refreshToken);
  if (!result) {
    return reply.status(401).send({ error: 'Invalid refresh token' });
  }
  return reply.send(AuthView.toAuthDTO(result));
};
`;
}

function generateFastifyAuthRoutes(_config: ProjectConfig): string {
  return `import { FastifyInstance } from 'fastify';
import * as AuthController from '../controller/auth.controller';

export default async function authRoutes(app: FastifyInstance) {
  app.post('/register', AuthController.register);
  app.post('/login', AuthController.login);
  app.post('/refresh', AuthController.refreshToken);
}
`;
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

  const serverSqlDbs = ['postgresql', 'mysql', 'mariadb', 'sqlserver'];
  if (config.database === 'sqlite') {
    // SQLite is file-based: no host/port/credentials, just a file path.
    envContent += `DATABASE_URL="file:./dev.db"\n`;
  } else if (serverSqlDbs.includes(config.database)) {
    envContent += `DB_HOST=localhost
DB_PORT=${config.database === 'postgresql' ? '5432' : config.database === 'mysql' || config.database === 'mariadb' ? '3306' : '1433'}
DB_USER=username
DB_PASSWORD=password
DB_NAME=${config.projectName}_db
`;
    if (config.orm === 'prisma') {
      const dbUrl =
        config.database === 'postgresql'
          ? `postgresql://username:password@localhost:5432/${config.projectName}_db?schema=public`
          : config.database === 'mysql' || config.database === 'mariadb'
          ? `mysql://username:password@localhost:3306/${config.projectName}_db`
          : `sqlserver://username:password@localhost:1433/${config.projectName}_db`;
      envContent += `DATABASE_URL="${dbUrl}"\n`;
    }
  } else if (config.database === 'mongodb') {
    envContent += `MONGODB_URI=mongodb://localhost:27017/${config.projectName}_db\n`;
    if (config.orm === 'prisma') {
      envContent += `DATABASE_URL="mongodb://localhost:27017/${config.projectName}_db"\n`;
    }
  } else if (config.database === 'redis') {
    envContent += `REDIS_HOST=localhost
REDIS_PORT=6379
`;
  }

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

async function generateTestingSetup(config: ProjectConfig, backendPath: string): Promise<void> {
  const testDir = path.join(backendPath, 'tests');
  await fs.ensureDir(testDir);

  const jestConfig = `module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.d.ts'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
};
`;
  await fs.writeFile(path.join(backendPath, 'jest.config.js'), jestConfig);

  const testExample = `import { buildServer } from '../src/server';

describe('Health check', () => {
  it('returns ok', async () => {
    const app = await buildServer();
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveProperty('status', 'ok');
    await app.close();
  });
});
`;
  await fs.writeFile(path.join(testDir, 'health.test.ts'), testExample);
}
