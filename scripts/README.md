# Testing Scripts 🧪

This directory contains scripts for testing the `create-stack-cli` package.

## Available Scripts

### 1. `npm test` - Automated Test (Recommended)
Runs a fully automated test that:
- ✅ Builds the package
- ✅ Generates a test project with default configuration
- ✅ Verifies all required files are created
- ✅ Shows test results

**Usage:**
```bash
npm test
```

**What it does:**
- Creates a project called `test-stack-app` with:
  - Express backend
  - PostgreSQL + Prisma
  - React frontend
  - All default features enabled

### 2. `npm run test:interactive` - Interactive Test
Runs the CLI interactively so you can test it manually:
- ✅ Builds the package
- ✅ Links it globally
- ✅ Runs the CLI with prompts
- ✅ You answer all questions manually

**Usage:**
```bash
npm run test:interactive
```

### 3. `npm run test:cleanup` - Cleanup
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

