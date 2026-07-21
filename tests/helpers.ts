import * as fs from 'fs-extra';
import * as os from 'os';
import * as path from 'path';
import { ProjectConfig } from '../src/types';

/**
 * Creates an isolated temp directory and chdir's into it so generators that
 * rely on `process.cwd()` write into a throwaway location. Returns a cleanup
 * function that restores the original cwd and removes the temp dir.
 */
export function useTempCwd(): {
  dir: string;
  restore: () => void;
} {
  const original = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'create-stack-test-'));
  process.chdir(dir);

  return {
    dir,
    restore: () => {
      process.chdir(original);
      fs.removeSync(dir);
    },
  };
}

/**
 * A fully-populated config with sensible defaults. Override individual fields
 * per test with the `overrides` argument.
 */
export function makeConfig(overrides: Partial<ProjectConfig> = {}): ProjectConfig {
  return {
    projectName: 'sample-app',
    backend: 'express',
    database: 'postgresql',
    orm: 'prisma',
    frontend: 'react',
    uiLibrary: 'tailwind',
    stateManagement: 'zustand',
    validation: 'zod',
    modules: { user: true, auth: true },
    swagger: true,
    docker: true,
    cicd: false,
    testing: 'jest',
    features: {
      fileUpload: true,
      rateLimiting: true,
      caching: false,
      rbac: true,
    },
    ...overrides,
  };
}
