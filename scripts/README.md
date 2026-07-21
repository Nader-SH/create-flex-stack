# Testing 🧪

The package has two layers of tests:

1. **Unit tests (Vitest)** — fast, isolated tests of the generators. This is the primary test suite.
2. **End-to-end / interactive scripts** — the helper scripts in this directory that generate a real project and (optionally) run `npm install`.

## Available Scripts

### 1. `npm test` - Unit Tests (Recommended)
Runs the [Vitest](https://vitest.dev) suite in `tests/`:
- ✅ No build step, no network, runs in ~2s
- ✅ Verifies option/constant logic (ORM filtering, defaults, …)
- ✅ Generates each layer (root, backend, frontend, docker) into a temp dir and asserts the output
- ✅ Covers both the Express and Fastify backends, and that stub backends fail loudly

**Usage:**
```bash
npm test            # run once
npm run test:watch  # watch mode
npm run test:coverage
```

### 2. `npm run test:e2e` - End-to-End Generation Test
Builds the package and generates a full `test-stack-app` project (Express + PostgreSQL + Prisma + React), then verifies the files exist. Slower — this is closer to a real run.

**Usage:**
```bash
npm run test:e2e
```

### 3. `npm run test:interactive` - Interactive Test
Runs the CLI interactively so you can test it manually:
- ✅ Builds the package
- ✅ Links it globally
- ✅ Runs the CLI with prompts
- ✅ You answer all questions manually

**Usage:**
```bash
npm run test:interactive
```

### 4. `npm run test:cleanup` - Cleanup
Removes all test projects and unlinks the package:
- ✅ Deletes all `test-*`, `*-test`, `*-app` directories
- ✅ Unlinks the global package

**Usage:**
```bash
npm run test:cleanup
```

## Quick Test Workflow

```bash
# 1. Run automated test
npm test

# 2. Check the generated project
cd test-stack-app
ls -la

# 3. Clean up when done
cd ..
npm run test:cleanup
```

## Test Configuration

The automated test uses this default configuration (in `test-auto.js`):

```javascript
{
  backend: 'express',
  database: 'postgresql',
  orm: 'prisma',
  frontend: 'react',
  uiLibrary: 'shadcn/ui',
  stateManagement: 'zustand',
  validation: 'zod',
  modules: { user: true, auth: true },
  swagger: true,
  docker: true,
  testing: 'jest',
  features: {
    fileUpload: true,
    rateLimiting: true,
    caching: false,
    rbac: true,
  }
}
```

## Notes

- Test projects are automatically ignored by git (see `.gitignore`)
- The cleanup script removes all test projects matching patterns: `test-*`, `*-test`, `*-app`
- The interactive test requires manual input for all prompts

