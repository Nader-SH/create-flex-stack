import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs-extra';
import * as path from 'path';
import { generateRootFiles } from '../src/generator/root';
import { generateBackend } from '../src/generator/backend';
import { generateFrontend } from '../src/generator/frontend';
import { generateDockerFiles } from '../src/generator/docker';
import { useTempCwd, makeConfig } from './helpers';

// These tests exercise the file-generation layer directly (not the full
// `generateProject`, which would run `npm install` / `npx prisma generate`).
let ctx: ReturnType<typeof useTempCwd>;
const read = (rel: string) => fs.readFileSync(path.join(ctx.dir, rel), 'utf8');
const exists = (rel: string) => fs.existsSync(path.join(ctx.dir, rel));

beforeEach(() => {
  ctx = useTempCwd();
});
afterEach(() => {
  ctx.restore();
});

describe('root files', () => {
  it('generates README and .gitignore with project name', async () => {
    await generateRootFiles(makeConfig({ projectName: 'my-cool-app' }));
    expect(exists('my-cool-app/README.md')).toBe(true);
    expect(exists('my-cool-app/.gitignore')).toBe(true);
    expect(read('my-cool-app/README.md')).toContain('my-cool-app');
  });

  it('writes a root .env.example only when docker is enabled', async () => {
    await generateRootFiles(makeConfig({ docker: false }));
    expect(exists('sample-app/.env.example')).toBe(false);

    ctx.restore();
    ctx = useTempCwd();
    await generateRootFiles(makeConfig({ docker: true }));
    expect(exists('sample-app/.env.example')).toBe(true);
  });
});

describe('express backend generation', () => {
  it('scaffolds the full VMC structure', async () => {
    const config = makeConfig();
    await generateBackend(config);

    const base = 'sample-app/backend';
    for (const f of [
      'package.json',
      'tsconfig.json',
      '.env.example',
      'src/server.ts',
      'src/controller/user.controller.ts',
      'src/modal/user.modal.ts',
      'src/view/user.view.ts',
      'src/routes/user.routes.ts',
      'src/config/database.ts',
    ]) {
      expect(exists(`${base}/${f}`), `${f} should exist`).toBe(true);
    }
  });

  it('emits a valid package.json for the backend', async () => {
    await generateBackend(makeConfig());
    const pkg = JSON.parse(read('sample-app/backend/package.json'));
    expect(pkg.name).toBeTruthy();
    expect(pkg.dependencies).toBeTypeOf('object');
    expect(pkg.dependencies.express).toBeTruthy();
  });

  it('includes the auth module only when requested', async () => {
    await generateBackend(makeConfig({ modules: { user: true, auth: false } }));
    expect(exists('sample-app/backend/src/controller/auth.controller.ts')).toBe(false);

    ctx.restore();
    ctx = useTempCwd();
    await generateBackend(makeConfig({ modules: { user: true, auth: true } }));
    expect(exists('sample-app/backend/src/controller/auth.controller.ts')).toBe(true);
  });

  it('generates a prisma schema when orm is prisma', async () => {
    await generateBackend(makeConfig({ orm: 'prisma', database: 'postgresql' }));
    expect(exists('sample-app/backend/prisma/schema.prisma')).toBe(true);
    expect(read('sample-app/backend/prisma/schema.prisma')).toContain('provider = "postgresql"');
  });

  it('writes swagger config only when enabled', async () => {
    await generateBackend(makeConfig({ swagger: false }));
    expect(exists('sample-app/backend/src/config/swagger.ts')).toBe(false);
  });
});

describe('fastify backend generation', () => {
  it('scaffolds the VMC structure for Fastify', async () => {
    const config = makeConfig({ backend: 'fastify' });
    await generateBackend(config);

    const base = 'sample-app/backend';
    for (const f of [
      'package.json',
      'tsconfig.json',
      '.env.example',
      'src/server.ts',
      'src/controller/user.controller.ts',
      'src/modal/user.modal.ts',
      'src/view/user.view.ts',
      'src/routes/user.routes.ts',
      'src/config/database.ts',
    ]) {
      expect(exists(`${base}/${f}`), `${f} should exist`).toBe(true);
    }
  });

  it('depends on fastify (not express) in its package.json', async () => {
    await generateBackend(makeConfig({ backend: 'fastify' }));
    const pkg = JSON.parse(read('sample-app/backend/package.json'));
    expect(pkg.dependencies.fastify).toBeTruthy();
    expect(pkg.dependencies.express).toBeUndefined();
    expect(read('sample-app/backend/src/server.ts')).toContain("from 'fastify'");
  });

  it('registers swagger/rate-limit deps only when those features are on', async () => {
    await generateBackend(makeConfig({ backend: 'fastify', swagger: true, features: { fileUpload: false, rateLimiting: true, caching: false, rbac: false } }));
    const pkg = JSON.parse(read('sample-app/backend/package.json'));
    expect(pkg.dependencies['@fastify/swagger']).toBeTruthy();
    expect(pkg.dependencies['@fastify/rate-limit']).toBeTruthy();
  });
});

describe('frontend generation', () => {
  it('scaffolds a React app', async () => {
    const config = makeConfig({ frontend: 'react' });
    await generateFrontend(config);
    expect(exists('sample-app/frontend/package.json')).toBe(true);
    expect(exists('sample-app/frontend/src/App.tsx')).toBe(true);
    const pkg = JSON.parse(read('sample-app/frontend/package.json'));
    expect(pkg.dependencies.react).toBeTruthy();
  });

  it('is a no-op when no frontend is selected', async () => {
    await generateFrontend(makeConfig({ frontend: null }));
    expect(exists('sample-app/frontend')).toBe(false);
  });
});

describe('docker generation', () => {
  it('writes docker-compose and Dockerfiles', async () => {
    const config = makeConfig({ docker: true, frontend: 'react' });
    // docker generator reads from an existing project root
    await generateRootFiles(config);
    await generateDockerFiles(config);
    expect(exists('sample-app/docker-compose.yml')).toBe(true);
    expect(read('sample-app/docker-compose.yml')).toContain(config.projectName);
  });
});
