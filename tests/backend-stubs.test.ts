import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { generateBackend } from '../src/generator/backend';
import { BackendFramework } from '../src/types';
import { useTempCwd, makeConfig } from './helpers';

let ctx: ReturnType<typeof useTempCwd>;
beforeEach(() => {
  ctx = useTempCwd();
});
afterEach(() => {
  ctx.restore();
});

// Backends that are still stubs and are expected to throw a clear error
// instead of silently producing a broken project.
const UNIMPLEMENTED: BackendFramework[] = ['nestjs', 'hono', 'koa', 'adonisjs', 'trpc', 'apollo'];

describe('unimplemented backends fail loudly', () => {
  for (const backend of UNIMPLEMENTED) {
    it(`${backend} throws a not-implemented error`, async () => {
      await expect(generateBackend(makeConfig({ backend }))).rejects.toThrow(/not yet implemented/i);
    });
  }
});
