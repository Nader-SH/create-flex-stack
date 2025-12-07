# Testing Guide for create-stack-cli

This guide will help you test the CLI tool locally.

## Prerequisites

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Make sure you have Node.js 18+ installed**

## Testing Methods

### Method 1: Using npm dev script (Recommended for Development)

This method uses `tsx` to run TypeScript directly without building:

```bash
npm run dev my-test-app
```

Or test it interactively:
```bash
npm run dev
# Then enter a project name when prompted
```

### Method 2: Build and Run (Production-like)

1. **Build the TypeScript code:**
   ```bash
   npm run build
   ```

2. **Test using the built version:**
   ```bash
   node dist/index.js my-test-app
   ```

3. **Or use the bin script:**
   ```bash
   chmod +x bin/create-stack-cli.js  # On Unix/Mac
   node bin/create-stack-cli.js my-test-app
   ```

### Method 3: Link locally (Best for Full Testing)

This allows you to use `npx create-stack-cli` locally:

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Link it globally:**
   ```bash
   npm link
   ```

3. **Test it:**
   ```bash
   create-stack-cli my-test-app
   ```

   Or:
   ```bash
   npx create-stack-cli my-test-app
   ```

4. **Unlink when done:**
   ```bash
   npm unlink -g create-stack-cli
   ```

## Quick Test Scenario

Here's a recommended test scenario that tests all major features:

1. **Run the CLI:**
   ```bash
   npm run dev test-project
   ```

2. **Select these options (or use defaults):**
   - Backend: **ExpressJS** ⭐
   - Database: **PostgreSQL** ⭐
   - ORM: **Prisma** ⭐
   - Include Frontend: **Yes**
   - Frontend: **React** ⭐
   - UI Library: **shadcn/ui** ⭐ (or TailwindCSS)
   - State Management: **Yes** → **Zustand** ⭐
   - User Module: **Yes** (default)
   - Auth Module: **Yes**
   - Swagger: **Yes** (default)
   - Docker: **Yes** (default)
   - CI/CD: **No** (optional)
   - Testing: **Jest** ⭐
   - File Upload: **Yes** (default)
   - Rate Limiting: **Yes** (default)
   - Caching: **Yes** (default)
   - RBAC: **Yes** (default)

3. **Verify the generated project:**
   ```bash
   cd test-project
   ls -la
   ```

4. **Check backend structure:**
   ```bash
   cd backend
   ls -la src/
   # Should see: controller, modal, view, routes, middleware, config, validation
   ```

5. **Check Prisma schema:**
   ```bash
   cat prisma/schema.prisma
   ```

6. **Check frontend structure:**
   ```bash
   cd ../frontend
   ls -la src/
   # Should see: components, pages, hooks, store (if state management)
   ```

7. **Verify package.json files:**
   ```bash
   # Backend
   cd ../backend
   cat package.json | grep -A 10 "dependencies"
   
   # Frontend
   cd ../frontend
   cat package.json | grep -A 10 "dependencies"
   ```

## Testing Individual Components

### Test Backend Generation Only

```bash
npm run dev backend-only-test
# Select: Express, PostgreSQL, Prisma
# Include Frontend: No
```

### Test Frontend Generation Only

(Note: Frontend is optional, so you'd need to modify prompts temporarily or test with full stack)

### Test with Different Databases

```bash
npm run dev test-mongodb
# Select: Express, MongoDB, Mongoose
```

```bash
npm run dev test-mysql
# Select: Express, MySQL, Prisma
```

### Test without Features

```bash
npm run dev minimal-test
# Select all defaults but disable:
# - Auth Module: No
# - Swagger: No
# - Docker: No
# - File Upload: No
# - Rate Limiting: No
# - Caching: No
# - RBAC: No
```

## Verification Checklist

After generating a project, verify:

- [ ] Backend folder exists with proper structure
- [ ] Frontend folder exists (if selected)
- [ ] `package.json` files are generated with correct dependencies
- [ ] `.env.example` files are created
- [ ] `tsconfig.json` files are present
- [ ] Prisma schema is generated (if using Prisma)
- [ ] Docker files are created (if enabled)
- [ ] README.md is generated at root
- [ ] All module files are created (controller, modal, view, routes)
- [ ] Validation files are generated
- [ ] Swagger config is created (if enabled)
- [ ] Test files are created (if Jest selected)

## Troubleshooting

### Issue: "Cannot find module" errors

**Solution:** Make sure dependencies are installed:
```bash
npm install
```

### Issue: TypeScript compilation errors

**Solution:** Check TypeScript version and build:
```bash
npm run build
```

### Issue: CLI not working after build

**Solution:** Make sure the `dist` folder was created and contains `.js` files:
```bash
ls -la dist/
```

### Issue: Permission denied on bin script

**Solution (Unix/Mac):**
```bash
chmod +x bin/create-stack-cli.js
```

**Solution (Windows):**
No need - Windows handles this differently.

## Automated Testing (Future)

To add automated tests in the future:

1. Create a `tests/` directory
2. Use a tool like `jest` or `mocha`
3. Test file generation, template rendering, etc.

Example structure:
```
tests/
  ├── unit/
  │   ├── templates.test.ts
  │   └── generators.test.ts
  └── integration/
      └── full-stack.test.ts
```

## Next Steps After Testing

Once you've verified everything works:

1. **Fix any bugs** found during testing
2. **Add error handling** for edge cases
3. **Improve user experience** based on testing feedback
4. **Document** any issues or limitations
5. **Prepare for release** (version bump, changelog, etc.)

## Example Full Test Run

```bash
# 1. Clean previous test (if exists)
rm -rf test-project

# 2. Build the CLI
npm run build

# 3. Run the CLI
npm run dev test-project

# 4. Navigate to generated project
cd test-project

# 5. Test backend installation
cd backend
npm install
npm run build

# 6. Test frontend installation (if generated)
cd ../frontend
npm install
npm run build

# 7. Verify everything works
echo "✅ Testing complete!"
```

Happy testing! 🚀

