import {
  BackendFramework,
  Database,
  ORM,
  FrontendFramework,
  UILibrary,
  StateManagement,
  ValidationLibrary,
  TestingFramework,
} from '../types';

export const BACKEND_OPTIONS: { name: string; value: BackendFramework; default?: boolean }[] = [
  { name: 'ExpressJS ⭐', value: 'express', default: true },
  { name: 'NestJS', value: 'nestjs' },
  { name: 'Fastify', value: 'fastify' },
  { name: 'Hono', value: 'hono' },
  { name: 'Koa', value: 'koa' },
  { name: 'AdonisJS', value: 'adonisjs' },
  { name: 'tRPC Backend', value: 'trpc' },
  { name: 'Apollo GraphQL Server', value: 'apollo' },
];

export const DATABASE_OPTIONS: { name: string; value: Database; default?: boolean }[] = [
  { name: 'PostgreSQL ⭐', value: 'postgresql', default: true },
  { name: 'MySQL', value: 'mysql' },
  { name: 'MariaDB', value: 'mariadb' },
  { name: 'SQLite', value: 'sqlite' },
  { name: 'SQL Server', value: 'sqlserver' },
  { name: 'MongoDB ⭐', value: 'mongodb' },
  { name: 'Firestore', value: 'firestore' },
  { name: 'DynamoDB', value: 'dynamodb' },
  { name: 'CouchDB', value: 'couchdb' },
  { name: 'SurrealDB ⭐', value: 'surrealdb' },
  { name: 'EdgeDB', value: 'edgedb' },
  { name: 'FaunaDB', value: 'faunadb' },
  { name: 'Redis ⭐ (cache)', value: 'redis' },
];

export const getORMOptions = (database: Database): { name: string; value: ORM; default?: boolean }[] => {
  const sqlDbs = ['postgresql', 'mysql', 'mariadb', 'sqlite', 'sqlserver'];
  const isSQL = sqlDbs.includes(database);

  if (isSQL) {
    return [
      { name: 'Prisma ⭐', value: 'prisma', default: true },
      { name: 'Sequelize', value: 'sequelize' },
      { name: 'TypeORM', value: 'typeorm' },
      { name: 'Drizzle ORM', value: 'drizzle' },
      { name: 'Knex.js', value: 'knex' },
    ];
  }

  switch (database) {
    case 'mongodb':
      return [
        { name: 'Mongoose ⭐', value: 'mongoose', default: true },
        { name: 'Prisma', value: 'prisma' },
      ];
    case 'firestore':
      return [{ name: 'FireORM', value: 'fireorm', default: true }];
    case 'dynamodb':
      return [{ name: 'Dynamoose', value: 'dynamoose', default: true }];
    case 'redis':
    case 'surrealdb':
    case 'edgedb':
    case 'faunadb':
    case 'couchdb':
      return [{ name: 'Native Client', value: 'prisma' }];
    default:
      return [{ name: 'Prisma ⭐', value: 'prisma', default: true }];
  }
};

export const FRONTEND_OPTIONS: { name: string; value: FrontendFramework; default?: boolean }[] = [
  { name: 'React ⭐', value: 'react', default: true },
  { name: 'Next.js', value: 'nextjs' },
  { name: 'Vue 3', value: 'vue3' },
  { name: 'Nuxt 3', value: 'nuxt3' },
  { name: 'Angular', value: 'angular' },
];

export const getUILibraryOptions = (
  frontend: FrontendFramework
): { name: string; value: UILibrary; default?: boolean }[] => {
  switch (frontend) {
    case 'react':
    case 'nextjs':
      return [
        { name: 'shadcn/ui ⭐', value: 'shadcn', default: true },
        { name: 'Material UI', value: 'mui' },
        { name: 'Chakra UI', value: 'chakra' },
        { name: 'Ant Design', value: 'antd' },
        { name: 'TailwindCSS ⭐', value: 'tailwind', default: true },
        { name: 'Mantine', value: 'mantine' },
        { name: 'Radix UI', value: 'radix' },
      ];
    case 'vue3':
    case 'nuxt3':
      return [
        { name: 'Vuetify ⭐', value: 'vuetify', default: true },
        { name: 'Naive UI', value: 'naiveui' },
        { name: 'Element Plus', value: 'elementplus' },
        { name: 'TailwindCSS ⭐', value: 'tailwind', default: true },
      ];
    case 'angular':
      return [
        { name: 'Angular Material ⭐', value: 'angularmaterial', default: true },
        { name: 'TailwindCSS ⭐', value: 'tailwind', default: true },
      ];
    default:
      return [];
  }
};

export const getStateManagementOptions = (
  frontend: FrontendFramework
): { name: string; value: StateManagement; default?: boolean }[] => {
  switch (frontend) {
    case 'react':
    case 'nextjs':
      return [
        { name: 'Zustand ⭐', value: 'zustand', default: true },
        { name: 'Redux Toolkit', value: 'redux' },
        { name: 'Jotai', value: 'jotai' },
        { name: 'Recoil', value: 'recoil' },
      ];
    case 'vue3':
    case 'nuxt3':
      return [
        { name: 'Pinia ⭐', value: 'pinia', default: true },
        { name: 'Vuex', value: 'vuex' },
      ];
    case 'angular':
      return [{ name: 'NgRx', value: 'ngrx', default: true }];
    default:
      return [];
  }
};

export const getValidationOptions = (
  backend: BackendFramework
): { name: string; value: ValidationLibrary; default?: boolean }[] => {
  if (backend === 'nestjs') {
    return [{ name: 'class-validator + class-transformer', value: 'class-validator', default: true }];
  }
  return [
    { name: 'Zod ⭐', value: 'zod', default: true },
    { name: 'Yup', value: 'yup' },
    { name: 'Joi', value: 'joi' },
    { name: 'Valibot', value: 'valibot' },
    { name: 'Ajv', value: 'ajv' },
  ];
};

export const TESTING_OPTIONS: { name: string; value: TestingFramework; default?: boolean }[] = [
  { name: 'Jest ⭐', value: 'jest', default: true },
  { name: 'Vitest', value: 'vitest' },
  { name: 'Playwright', value: 'playwright' },
];

