import { ProjectConfig } from '../../types';
import * as fs from 'fs-extra';
import * as path from 'path';

export async function generateDatabaseConfig(config: ProjectConfig, backendPath: string): Promise<void> {
  const dbConfigPath = path.join(backendPath, 'src', 'config', 'database.ts');
  await fs.ensureDir(path.dirname(dbConfigPath));

  let dbConfig = '';
  
  switch (config.orm) {
    case 'prisma':
      dbConfig = generatePrismaConfig(config);
      // Also generate Prisma schema
      await generatePrismaSchema(config, backendPath);
      break;
    case 'mongoose':
      dbConfig = generateMongooseConfig();
      break;
    case 'typeorm':
      dbConfig = generateTypeORMConfig(config);
      break;
    case 'sequelize':
      dbConfig = generateSequelizeConfig(config);
      break;
    case 'drizzle':
      dbConfig = generateDrizzleConfig(config);
      break;
    case 'knex':
      dbConfig = generateKnexConfig(config);
      break;
    default:
      dbConfig = generateDefaultConfig(config);
  }

  await fs.writeFile(dbConfigPath, dbConfig);
}

function generatePrismaConfig(config: ProjectConfig): string {
  const providerMap: Record<string, string> = {
    postgresql: 'postgresql',
    mysql: 'mysql',
    mariadb: 'mysql',
    sqlite: 'sqlite',
    sqlserver: 'sqlserver',
    mongodb: 'mongodb',
  };

  const provider = providerMap[config.database] || 'postgresql';
  
  return `import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export default prisma;
`;
}

function generateMongooseConfig(): string {
  return `import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/myapp');
    console.log(\`MongoDB Connected: \${conn.connection.host}\`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

export default connectDB;
`;
}

function generateTypeORMConfig(config: ProjectConfig): string {
  const typeMap: Record<string, string> = {
    postgresql: 'postgres',
    mysql: 'mysql',
    mariadb: 'mariadb',
    sqlite: 'sqlite',
    sqlserver: 'mssql',
  };

  const type = typeMap[config.database] || 'postgres';

  return `import { DataSource } from 'typeorm';
import { config } from 'dotenv';

config();

export const AppDataSource = new DataSource({
  type: '${type}',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
});

export default AppDataSource;
`;
}

function generateSequelizeConfig(config: ProjectConfig): string {
  const dialectMap: Record<string, string> = {
    postgresql: 'postgres',
    mysql: 'mysql',
    mariadb: 'mariadb',
    sqlite: 'sqlite',
    sqlserver: 'mssql',
  };

  const dialect = dialectMap[config.database] || 'postgres';

  return `import { Sequelize } from 'sequelize';
import { config } from 'dotenv';

config();

const sequelize = new Sequelize(
  process.env.DB_NAME || '',
  process.env.DB_USER || '',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    dialect: '${dialect}',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
  }
);

export default sequelize;
`;
}

function generateDrizzleConfig(config: ProjectConfig): string {
  return `import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

export const db = drizzle(pool);
export default db;
`;
}

function generateKnexConfig(config: ProjectConfig): string {
  const clientMap: Record<string, string> = {
    postgresql: 'pg',
    mysql: 'mysql2',
    mariadb: 'mysql2',
    sqlite: 'better-sqlite3',
    sqlserver: 'mssql',
  };

  const client = clientMap[config.database] || 'pg';

  return `import knex from 'knex';
import { config } from 'dotenv';

config();

const db = knex({
  client: '${client}',
  connection: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  },
});

export default db;
`;
}

function generateDefaultConfig(config: ProjectConfig): string {
  return `// Database configuration for ${config.database}
export const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
};
`;
}

export async function generateValidationLayer(
  config: ProjectConfig,
  backendPath: string
): Promise<void> {
  const validationPath = path.join(backendPath, 'src', 'validation');
  await fs.ensureDir(validationPath);

  if (config.validation === 'zod') {
    await generateZodValidators(config, validationPath);
  } else if (config.validation === 'yup') {
    await generateYupValidators(config, validationPath);
  } else if (config.validation === 'joi') {
    await generateJoiValidators(config, validationPath);
  }
}

async function generateZodValidators(config: ProjectConfig, validationPath: string): Promise<void> {
  const userValidator = `import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  age: z.number().optional(),
});

export const updateUserSchema = createUserSchema.partial();

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
`;
  
  await fs.writeFile(path.join(validationPath, 'user.validator.ts'), userValidator);
  await fs.writeFile(
    path.join(validationPath, 'index.ts'),
    `export * from './user.validator';\n`
  );
}

async function generateYupValidators(config: ProjectConfig, validationPath: string): Promise<void> {
  const userValidator = `import * as yup from 'yup';

export const createUserSchema = yup.object({
  name: yup.string().min(3, 'Name must be at least 3 characters').required(),
  email: yup.string().email('Invalid email address').required(),
  password: yup.string().min(6, 'Password must be at least 6 characters').required(),
  age: yup.number().optional(),
});

export const updateUserSchema = createUserSchema.partial();

export const loginSchema = yup.object({
  email: yup.string().email('Invalid email address').required(),
  password: yup.string().required('Password is required'),
});
`;
  
  await fs.writeFile(path.join(validationPath, 'user.validator.ts'), userValidator);
  await fs.writeFile(
    path.join(validationPath, 'index.ts'),
    `export * from './user.validator';\n`
  );
}

async function generateJoiValidators(config: ProjectConfig, validationPath: string): Promise<void> {
  const userValidator = `import Joi from 'joi';

export const createUserSchema = Joi.object({
  name: Joi.string().min(3).required().messages({
    'string.min': 'Name must be at least 3 characters',
    'any.required': 'Name is required',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Invalid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters',
    'any.required': 'Password is required',
  }),
  age: Joi.number().optional(),
});

export const updateUserSchema = createUserSchema.fork(['name', 'email', 'password'], (schema) =>
  schema.optional()
);

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});
`;
  
  await fs.writeFile(path.join(validationPath, 'user.validator.ts'), userValidator);
  await fs.writeFile(
    path.join(validationPath, 'index.ts'),
    `export * from './user.validator';\n`
  );
}

async function generatePrismaSchema(config: ProjectConfig, backendPath: string): Promise<void> {
  const prismaDir = path.join(backendPath, 'prisma');
  await fs.ensureDir(prismaDir);
  
  const providerMap: Record<string, string> = {
    postgresql: 'postgresql',
    mysql: 'mysql',
    mariadb: 'mysql',
    sqlite: 'sqlite',
    sqlserver: 'sqlserver',
    mongodb: 'mongodb',
  };

  const provider = providerMap[config.database] || 'postgresql';
  // Prisma resolves the connection string from DATABASE_URL for every provider
  // (including SQLite, whose value is "file:./dev.db"). A raw, unquoted path is
  // invalid schema syntax, so always reference the env var.
  const urlEnv = 'env("DATABASE_URL")';

  let schema = `// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "${provider}"
  url      = ${urlEnv}
}

`;

  // Add User model if user module is enabled
  if (config.modules && config.modules.user) {
    schema += `
model User {
  id        String   @id @default(cuid())
  name      String
  email     String   @unique
  password  String
  age       Int?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("users")
}
`;
  }

  await fs.writeFile(path.join(prismaDir, 'schema.prisma'), schema);
}

