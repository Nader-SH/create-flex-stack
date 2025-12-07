export interface ProjectConfig {
  projectName: string;
  backend: BackendFramework;
  database: Database;
  orm: ORM;
  frontend: FrontendFramework | null;
  uiLibrary: UILibrary | null;
  stateManagement: StateManagement | null;
  validation: ValidationLibrary;
  modules: {
    user: boolean;
    auth: boolean;
  };
  swagger: boolean;
  docker: boolean;
  cicd: boolean;
  testing: TestingFramework;
  features: {
    fileUpload: boolean;
    rateLimiting: boolean;
    caching: boolean;
    rbac: boolean;
  };
}

export type BackendFramework =
  | 'express'
  | 'nestjs'
  | 'fastify'
  | 'hono'
  | 'koa'
  | 'adonisjs'
  | 'trpc'
  | 'apollo';

export type Database =
  | 'postgresql'
  | 'mysql'
  | 'mariadb'
  | 'sqlite'
  | 'sqlserver'
  | 'mongodb'
  | 'firestore'
  | 'dynamodb'
  | 'couchdb'
  | 'surrealdb'
  | 'edgedb'
  | 'faunadb'
  | 'redis';

export type ORM =
  | 'prisma'
  | 'sequelize'
  | 'typeorm'
  | 'drizzle'
  | 'knex'
  | 'mongoose'
  | 'fireorm'
  | 'dynamoose';

export type FrontendFramework =
  | 'react'
  | 'nextjs'
  | 'vue3'
  | 'nuxt3'
  | 'angular';

export type UILibrary =
  | 'shadcn'
  | 'mui'
  | 'chakra'
  | 'antd'
  | 'tailwind'
  | 'mantine'
  | 'radix'
  | 'vuetify'
  | 'naiveui'
  | 'elementplus'
  | 'angularmaterial';

export type StateManagement =
  | 'zustand'
  | 'redux'
  | 'jotai'
  | 'recoil'
  | 'pinia'
  | 'vuex'
  | 'ngrx';

export type ValidationLibrary =
  | 'zod'
  | 'yup'
  | 'joi'
  | 'valibot'
  | 'ajv'
  | 'class-validator';

export type TestingFramework = 'jest' | 'vitest' | 'playwright';

