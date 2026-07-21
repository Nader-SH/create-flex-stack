import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs-extra';
import * as path from 'path';
import { generateBackend } from '../src/generator/backend';
import { BackendFramework } from '../src/types';
import { useTempCwd, makeConfig } from './helpers';

let ctx: ReturnType<typeof useTempCwd>;
const envOf = () => fs.readFileSync(path.join(ctx.dir, 'sample-app/backend/.env'), 'utf8');
const schemaOf = () =>
  fs.readFileSync(path.join(ctx.dir, 'sample-app/backend/prisma/schema.prisma'), 'utf8');

beforeEach(() => {
  ctx = useTempCwd();
});
afterEach(() => {
  ctx.restore();
});

// Run each assertion for both implemented backends so their env logic stays in sync.
const BACKENDS: BackendFramework[] = ['express', 'fastify'];

for (const backend of BACKENDS) {
  describe(`${backend} .env generation`, () => {
    it('sqlite uses a file DATABASE_URL and no host/port/credentials', async () => {
      await generateBackend(makeConfig({ backend, database: 'sqlite', orm: 'prisma' }));
      const env = envOf();
      expect(env).toContain('DATABASE_URL="file:./dev.db"');
      expect(env).not.toContain('DB_PORT=1433'); // sqlserver port leaking into sqlite
      expect(env).not.toContain('DB_HOST=');
    });

    it('mongodb + prisma writes a full mongodb:// DATABASE_URL', async () => {
      await generateBackend(makeConfig({ backend, database: 'mongodb', orm: 'prisma' }));
      expect(envOf()).toContain('DATABASE_URL="mongodb://localhost:27017/sample-app_db"');
    });

    it('does not duplicate REDIS_HOST when redis is the primary db', async () => {
      await generateBackend(
        makeConfig({
          backend,
          database: 'redis',
          orm: 'prisma',
          features: { fileUpload: false, rateLimiting: false, caching: true, rbac: false },
        })
      );
      const occurrences = envOf().split('REDIS_HOST=').length - 1;
      expect(occurrences).toBe(1);
    });

    it('adds a Redis cache block when caching is on with a non-redis primary db', async () => {
      await generateBackend(
        makeConfig({
          backend,
          database: 'postgresql',
          orm: 'prisma',
          features: { fileUpload: false, rateLimiting: false, caching: true, rbac: false },
        })
      );
      expect(envOf()).toContain('# Redis (Cache)');
    });
  });
}

describe('prisma schema', () => {
  it('always references env("DATABASE_URL") (never a raw path)', async () => {
    ctx.restore();
    ctx = useTempCwd();
    await generateBackend(makeConfig({ backend: 'express', database: 'sqlite', orm: 'prisma' }));
    const schema = schemaOf();
    expect(schema).toContain('url      = env("DATABASE_URL")');
    expect(schema).not.toContain('url      = file:');
  });
});
