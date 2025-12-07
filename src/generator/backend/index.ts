import { ProjectConfig } from '../../types';
import * as fs from 'fs-extra';
import * as path from 'path';
import { generateExpressBackend } from './express';
import { generateNestJSBackend } from './nestjs';
import { generateFastifyBackend } from './fastify';
import { generateHonoBackend } from './hono';
import { generateKoaBackend } from './koa';
import { generateAdonisJSBackend } from './adonisjs';
import { generateTRPCBackend } from './trpc';
import { generateApolloBackend } from './apollo';

export async function generateBackend(config: ProjectConfig): Promise<void> {
  const backendPath = path.join(process.cwd(), config.projectName, 'backend');
  await fs.ensureDir(backendPath);

  switch (config.backend) {
    case 'express':
      await generateExpressBackend(config, backendPath);
      break;
    case 'nestjs':
      await generateNestJSBackend(config, backendPath);
      break;
    case 'fastify':
      await generateFastifyBackend(config, backendPath);
      break;
    case 'hono':
      await generateHonoBackend(config, backendPath);
      break;
    case 'koa':
      await generateKoaBackend(config, backendPath);
      break;
    case 'adonisjs':
      await generateAdonisJSBackend(config, backendPath);
      break;
    case 'trpc':
      await generateTRPCBackend(config, backendPath);
      break;
    case 'apollo':
      await generateApolloBackend(config, backendPath);
      break;
    default:
      throw new Error(`Unsupported backend: ${config.backend}`);
  }
}

