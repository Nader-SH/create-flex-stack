import { ProjectConfig } from '../../types';

/**
 * Template generators for backend frameworks
 * These generate file content based on configuration
 */

export function generateExpressPackageJson(config: ProjectConfig): any {
  const dependencies: Record<string, string> = {
    express: '^4.18.2',
    cors: '^2.8.5',
    dotenv: '^16.3.1',
  };

  const devDependencies: Record<string, string> = {
    '@types/express': '^4.17.21',
    '@types/cors': '^2.8.17',
    '@types/node': '^20.10.6',
    typescript: '^5.3.3',
    'ts-node': '^10.9.2',
    nodemon: '^3.0.2',
  };

  // Add database/ORM dependencies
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

  // Add validation library
  if (config.validation === 'zod') {
    dependencies['zod'] = '^3.22.4';
    dependencies['express-validator'] = '^7.0.1';
  } else if (config.validation === 'yup') {
    dependencies['yup'] = '^1.4.0';
  } else if (config.validation === 'joi') {
    dependencies['joi'] = '^17.11.0';
  }

  // Add Swagger
  if (config.swagger) {
    dependencies['swagger-jsdoc'] = '^6.2.8';
    dependencies['swagger-ui-express'] = '^5.0.0';
    devDependencies['@types/swagger-ui-express'] = '^4.1.3';
    devDependencies['@types/swagger-jsdoc'] = '^6.0.1';
  }

  // Add auth dependencies
  if (config.modules.auth) {
    dependencies['jsonwebtoken'] = '^9.0.2';
    dependencies['bcryptjs'] = '^2.4.3';
    devDependencies['@types/jsonwebtoken'] = '^9.0.5';
    devDependencies['@types/bcryptjs'] = '^2.4.6';
  }

  // Add file upload
  if (config.features.fileUpload) {
    dependencies['multer'] = '^1.4.5-lts.1';
    devDependencies['@types/multer'] = '^1.4.11';
  }

  // Add rate limiting
  if (config.features.rateLimiting) {
    dependencies['express-rate-limit'] = '^7.1.5';
  }

  // Add Redis caching
  if (config.features.caching) {
    dependencies['ioredis'] = '^5.3.2';
  }

  // Add testing
  if (config.testing === 'jest') {
    devDependencies['jest'] = '^29.7.0';
    devDependencies['@types/jest'] = '^29.5.11';
    devDependencies['ts-jest'] = '^29.1.1';
    devDependencies['supertest'] = '^6.3.3';
    devDependencies['@types/supertest'] = '^6.0.2';
  }

  return {
    name: `${config.projectName}-backend`,
    version: '1.0.0',
    description: 'Backend API',
    main: 'dist/server.js',
    scripts: {
      dev: 'nodemon --exec ts-node src/server.ts',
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

export function generateExpressServer(config: ProjectConfig): string {
  let swaggerSetup = '';
  if (config.swagger) {
    swaggerSetup = `swaggerSetup(app);
`;
  }

  let rateLimitSetup = '';
  if (config.features.rateLimiting) {
    rateLimitSetup = `app.use('/api/', apiLimiter);
`;
  }

  // Database connection import
  let dbImport = '';
  let dbInit = '';
  
  if (config.orm === 'mongoose') {
    dbImport = "import connectDB from './config/database';";
    dbInit = `
// Initialize database connection
connectDB();
`;
  } else if (config.orm === 'typeorm') {
    dbImport = "import AppDataSource from './config/database';";
    dbInit = `
// Initialize database connection
AppDataSource.initialize()
  .then(() => {
    console.log('✅ Database connected successfully');
  })
  .catch((error) => {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  });
`;
  } else if (config.orm === 'sequelize') {
    dbImport = "import sequelize from './config/database';";
    dbInit = `
// Initialize database connection
sequelize.authenticate()
  .then(() => {
    console.log('✅ Database connected successfully');
  })
  .catch((error) => {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  });
`;
  } else if (config.orm === 'prisma') {
    dbImport = "import prisma from './config/database';";
    dbInit = `
// Test database connection
prisma.\$connect()
  .then(() => {
    console.log('✅ Database connected successfully');
  })
  .catch((error) => {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  });
`;
  }

  return `import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
${dbImport}
${config.swagger ? "import swaggerSetup from './config/swagger';" : ''}
${config.features.rateLimiting ? "import { apiLimiter } from './middleware/rateLimit';" : ''}
${config.modules.user ? "import userRoutes from './routes/user.routes';" : ''}
${config.modules.auth ? "import authRoutes from './routes/auth.routes';" : ''}

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

${dbInit}
// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

${rateLimitSetup}
${swaggerSetup}
// Routes
${config.modules.user ? "app.use('/api/users', userRoutes);" : ''}
${config.modules.auth ? "app.use('/api/auth', authRoutes);" : ''}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(\`🚀 Server running on http://localhost:\${PORT}\`);
  ${config.swagger ? `console.log(\`📚 Swagger docs available at http://localhost:\${PORT}/docs\`);` : ''}
});

export default app;
`;
}

export function generateSwaggerConfig(backend: string): string {
  if (backend === 'express') {
    return `import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Documentation',
      version: '1.0.0',
      description: 'API Documentation for the application',
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.ts', './src/controller/*.ts'],
};

const swaggerSpec = swaggerJsdoc(options);

export default function swaggerSetup(app: Express): void {
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

export { swaggerSpec };
`;
  }
  return '';
}

// Express Controller Template
export function generateExpressController(config: ProjectConfig, moduleName: string): string {
  const isAuth = moduleName === 'auth';
  const validationImport = config.validation === 'zod' 
    ? "import { createUserSchema, updateUserSchema, loginSchema } from '../validation';"
    : config.validation === 'yup'
    ? "import { createUserSchema, updateUserSchema, loginSchema } from '../validation';"
    : "// Import validation schemas";

  if (moduleName === 'user') {
    return `import { Request, Response, NextFunction } from 'express';
import * as UserModal from '../modal/user.modal';
import * as UserView from '../view/user.view';

${validationImport}

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: List of users
 */
export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await UserModal.findAll();
    res.json(UserView.toListDTO(users));
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User details
 */
export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await UserModal.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(UserView.toDTO(user));
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: User created
 */
export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    ${config.validation === 'zod' ? `
    const validatedData = createUserSchema.parse(req.body);` : `
    // TODO: Validate req.body with your validation library`}
    
    const user = await UserModal.create(req.body);
    res.status(201).json(UserView.toDTO(user));
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update user
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: User updated
 */
export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    ${config.validation === 'zod' ? `
    const validatedData = updateUserSchema.parse(req.body);` : ''}
    
    const user = await UserModal.update(req.params.id, req.body);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(UserView.toDTO(user));
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete user
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       204:
 *         description: User deleted
 */
export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await UserModal.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
`;
  } else if (moduleName === 'auth') {
    return `import { Request, Response, NextFunction } from 'express';
import * as AuthModal from '../modal/auth.modal';
import * as AuthView from '../view/auth.view';

${validationImport}

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: User registered
 */
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    ${config.validation === 'zod' ? `
    const validatedData = createUserSchema.parse(req.body);` : ''}
    
    const result = await AuthModal.register(req.body);
    res.status(201).json(AuthView.toAuthDTO(result));
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 */
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    ${config.validation === 'zod' ? `
    const validatedData = loginSchema.parse(req.body);` : ''}
    
    const result = await AuthModal.login(req.body.email, req.body.password);
    if (!result) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    res.json(AuthView.toAuthDTO(result));
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Token refreshed
 */
export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AuthModal.refreshToken(req.body.refreshToken);
    if (!result) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }
    res.json(AuthView.toAuthDTO(result));
  } catch (error) {
    next(error);
  }
};
`;
  }
  return '';
}

// Express Modal (Model) Template - VMC Architecture
export function generateExpressModal(config: ProjectConfig, moduleName: string): string {
  const ormImport = config.orm === 'prisma' 
    ? "import prisma from '../config/database';"
    : config.orm === 'mongoose'
    ? "import User from '../config/database';"
    : "// Import your ORM/database client";

  if (moduleName === 'user') {
    if (config.orm === 'prisma') {
      return `import prisma from '../config/database';

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  age?: number;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  password?: string;
  age?: number;
}

export const findAll = async () => {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      age: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const findById = async (id: string) => {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      age: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const findByEmail = async (email: string) => {
  return prisma.user.findUnique({
    where: { email },
  });
};

export const create = async (data: CreateUserInput) => {
  return prisma.user.create({
    data,
    select: {
      id: true,
      name: true,
      email: true,
      age: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const update = async (id: string, data: UpdateUserInput) => {
  return prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      age: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const remove = async (id: string) => {
  return prisma.user.delete({
    where: { id },
  });
};
`;
    } else if (config.orm === 'mongoose') {
      return `import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  age: { type: Number, optional: true },
}, { timestamps: true });

export const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  age?: number;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  password?: string;
  age?: number;
}

export const findAll = async () => {
  return UserModel.find({}).select('-password').exec();
};

export const findById = async (id: string) => {
  return UserModel.findById(id).select('-password').exec();
};

export const findByEmail = async (email: string) => {
  return UserModel.findOne({ email }).exec();
};

export const create = async (data: CreateUserInput) => {
  const user = new UserModel(data);
  await user.save();
  return user.toObject({ transform: (doc, ret) => { delete ret.password; return ret; } });
};

export const update = async (id: string, data: UpdateUserInput) => {
  return UserModel.findByIdAndUpdate(id, data, { new: true }).select('-password').exec();
};

export const remove = async (id: string) => {
  return UserModel.findByIdAndDelete(id).exec();
};
`;
    } else {
      return `// User Modal - Business Logic Layer
// TODO: Implement with your ORM (${config.orm})

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  age?: number;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  password?: string;
  age?: number;
}

export const findAll = async () => {
  // TODO: Implement find all users
  return [];
};

export const findById = async (id: string) => {
  // TODO: Implement find user by ID
  return null;
};

export const findByEmail = async (email: string) => {
  // TODO: Implement find user by email
  return null;
};

export const create = async (data: CreateUserInput) => {
  // TODO: Implement create user
  return data;
};

export const update = async (id: string, data: UpdateUserInput) => {
  // TODO: Implement update user
  return null;
};

export const remove = async (id: string) => {
  // TODO: Implement delete user
  return null;
};
`;
    }
  } else if (moduleName === 'auth') {
    return `import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import * as UserModal from './user.modal';

export interface AuthResult {
  user: any;
  accessToken: string;
  refreshToken: string;
}

export const register = async (data: { name: string; email: string; password: string }) => {
  const hashedPassword = await bcrypt.hash(data.password, 10);
  const user = await UserModal.create({ ...data, password: hashedPassword });
  
  const userId = (user as any).id || (user as any)._id;
  const jwtSecret: string = process.env.JWT_SECRET || 'secret';
  const jwtRefreshSecret: string = process.env.JWT_REFRESH_SECRET || 'refresh_secret';
  // Cast: newer @types/jsonwebtoken narrows expiresIn to a template literal type
  // that a plain string is not assignable to.
  const accessTokenExpiresIn = (process.env.JWT_EXPIRES_IN || '1d') as SignOptions['expiresIn'];
  const refreshTokenExpiresIn = (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as SignOptions['expiresIn'];
  
  const accessTokenOptions: SignOptions = {
    expiresIn: accessTokenExpiresIn,
  };
  
  const refreshTokenOptions: SignOptions = {
    expiresIn: refreshTokenExpiresIn,
  };
  
  const accessToken = jwt.sign(
    { userId },
    jwtSecret,
    accessTokenOptions
  );
  
  const refreshToken = jwt.sign(
    { userId },
    jwtRefreshSecret,
    refreshTokenOptions
  );

  return {
    user,
    accessToken,
    refreshToken,
  };
};

export const login = async (email: string, password: string): Promise<AuthResult | null> => {
  const user = await UserModal.findByEmail(email);
  if (!user || !(user as any).password) {
    return null;
  }
  
  const isPasswordValid = await bcrypt.compare(password, (user as any).password);
  if (!isPasswordValid) {
    return null;
  }
  
  const userId = (user as any).id || (user as any)._id;
  const jwtSecret: string = process.env.JWT_SECRET || 'secret';
  const jwtRefreshSecret: string = process.env.JWT_REFRESH_SECRET || 'refresh_secret';
  // Cast: newer @types/jsonwebtoken narrows expiresIn to a template literal type
  // that a plain string is not assignable to.
  const accessTokenExpiresIn = (process.env.JWT_EXPIRES_IN || '1d') as SignOptions['expiresIn'];
  const refreshTokenExpiresIn = (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as SignOptions['expiresIn'];
  
  const accessTokenOptions: SignOptions = {
    expiresIn: accessTokenExpiresIn,
  };
  
  const refreshTokenOptions: SignOptions = {
    expiresIn: refreshTokenExpiresIn,
  };
  
  const accessToken = jwt.sign(
    { userId },
    jwtSecret,
    accessTokenOptions
  );
  
  const refreshToken = jwt.sign(
    { userId },
    jwtRefreshSecret,
    refreshTokenOptions
  );

  // Remove password from user object
  const { password: _, ...userWithoutPassword } = user as any;

  return {
    user: userWithoutPassword,
    accessToken,
    refreshToken,
  };
};

export const refreshToken = async (refreshToken: string): Promise<AuthResult | null> => {
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'refresh_secret') as any;
    const userId = decoded.userId;
    
    const user = await UserModal.findById(userId);
    if (!user) {
      return null;
    }
    
    const jwtSecret: string = process.env.JWT_SECRET || 'secret';
    const jwtRefreshSecret: string = process.env.JWT_REFRESH_SECRET || 'refresh_secret';
    const accessTokenExpiresIn = (process.env.JWT_EXPIRES_IN || '1d') as SignOptions['expiresIn'];
    const refreshTokenExpiresIn = (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as SignOptions['expiresIn'];
    
    const accessTokenOptions: SignOptions = {
      expiresIn: accessTokenExpiresIn,
    };
    
    const refreshTokenOptions: SignOptions = {
      expiresIn: refreshTokenExpiresIn,
    };
    
    const newAccessToken = jwt.sign(
      { userId },
      jwtSecret,
      accessTokenOptions
    );
    
    const newRefreshToken = jwt.sign(
      { userId },
      jwtRefreshSecret,
      refreshTokenOptions
    );

    // Remove password from user object if exists
    const { password: _, ...userWithoutPassword } = user as any;

    return {
      user: userWithoutPassword,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  } catch {
    return null;
  }
};
`;
  }
  return '';
}

// Express View Template - DTO Transformation Layer
export function generateExpressView(config: ProjectConfig, moduleName: string): string {
  if (moduleName === 'user') {
    return `// User View - DTO Transformation Layer

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  age?: number;
  createdAt: Date;
  updatedAt: Date;
}

export const toDTO = (user: any): UserDTO => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    age: user.age,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

export const toListDTO = (users: any[]): UserDTO[] => {
  return users.map(toDTO);
};
`;
  } else if (moduleName === 'auth') {
    return `// Auth View - DTO Transformation Layer

export interface AuthDTO {
  user: {
    id: string;
    name: string;
    email: string;
  };
  accessToken: string;
  refreshToken: string;
}

export const toAuthDTO = (authResult: { user: any; accessToken: string; refreshToken: string }): AuthDTO => {
  return {
    user: {
      id: authResult.user.id,
      name: authResult.user.name,
      email: authResult.user.email,
    },
    accessToken: authResult.accessToken,
    refreshToken: authResult.refreshToken,
  };
};
`;
  }
  return '';
}

// Express Routes Template
export function generateExpressRoutes(config: ProjectConfig, moduleName: string): string {
  if (moduleName === 'user') {
    return `import { Router } from 'express';
import * as UserController from '../controller/${moduleName}.controller';
${config.features.rbac ? "import { requireRole, Role } from '../middleware/rbac';" : ''}

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management endpoints
 */

router.get('/', UserController.getAllUsers);
router.get('/:id', UserController.getUserById);
router.post('/', UserController.createUser);
router.put('/:id', UserController.updateUser);
router.delete('/:id', UserController.deleteUser);

export default router;
`;
  } else if (moduleName === 'auth') {
    return `import { Router } from 'express';
import * as AuthController from '../controller/${moduleName}.controller';
${config.features.rateLimiting ? "import { authLimiter } from '../middleware/rateLimit';" : ''}

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication endpoints
 */

${config.features.rateLimiting ? 'router.post(\'/register\', authLimiter, AuthController.register);' : 'router.post(\'/register\', AuthController.register);'}
${config.features.rateLimiting ? 'router.post(\'/login\', authLimiter, AuthController.login);' : 'router.post(\'/login\', AuthController.login);'}
router.post('/refresh', AuthController.refreshToken);

export default router;
`;
  }
  return '';
}

// Express Middleware Template
export function generateExpressMiddleware(config: ProjectConfig, srcPath: string): string {
  return `// Express middleware setup
// Add custom middleware here
`;
}

