# How to Test create-stack-cli

## 🚀 Quick Test (3 Steps)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Run the CLI
```bash
npm run dev my-test-app
```

### Step 3: Follow the Prompts
Use default selections (press Enter) or choose your preferred options.

That's it! The CLI will generate your project.

---

## 📋 Detailed Testing Guide

### Prerequisites

1. **Node.js 18+** installed
2. **npm** or **yarn** package manager

### Installation

```bash
# Clone/navigate to the project directory
cd create-flex-stack

# Install all dependencies
npm install
```

### Testing Methods

#### Method 1: Development Mode (Recommended)

This runs TypeScript directly without building:

```bash
npm run dev my-test-app
```

**What happens:**
- Runs the CLI using `tsx` (TypeScript executor)
- Prompts you for configuration options
- Generates the project structure
- Creates all necessary files

#### Method 2: Build First, Then Run

```bash
# Step 1: Build TypeScript to JavaScript
npm run build

# Step 2: Run the compiled version
node dist/index.js my-test-app
```

#### Method 3: Link Globally (For Full Testing)

```bash
# Build the project
npm run build

# Link it globally (creates a symlink)
npm link

# Now you can use it from anywhere
create-stack-cli my-test-app

# Or with npx
npx create-stack-cli my-test-app

# When done testing, unlink
npm unlink -g create-stack-cli
```

---

## 🧪 Test Scenarios

### Scenario 1: Full Stack with Express + React

```bash
npm run dev fullstack-test
```

**Select:**
- Backend: ExpressJS ⭐
- Database: PostgreSQL ⭐
- ORM: Prisma ⭐
- Frontend: Yes → React ⭐
- UI Library: shadcn/ui ⭐
- State Management: Yes → Zustand ⭐
- All features: Yes (defaults)

**Verify:**
```bash
cd fullstack-test
ls backend/src/  # Should see: controller, modal, view, routes, etc.
ls frontend/src/ # Should see: components, pages, etc.
cat backend/prisma/schema.prisma  # Should see User model
```

### Scenario 2: Backend Only

```bash
npm run dev backend-only-test
```

**Select:**
- Backend: ExpressJS
- Database: PostgreSQL
- ORM: Prisma
- Frontend: **No**
- All other defaults

**Verify:**
```bash
cd backend-only-test
# Should only have backend folder
ls  # Should NOT have frontend folder
```

### Scenario 3: MongoDB with Mongoose

```bash
npm run dev mongodb-test
```

**Select:**
- Backend: ExpressJS
- Database: **MongoDB**
- ORM: **Mongoose**
- Frontend: No
- Other defaults

**Verify:**
```bash
cd mongodb-test
cat backend/src/config/database.ts  # Should use mongoose
```

### Scenario 4: Minimal Setup

```bash
npm run dev minimal-test
```

**Select:**
- Backend: ExpressJS
- Database: PostgreSQL
- ORM: Prisma
- Frontend: **No**
- User Module: **No**
- Auth Module: **No**
- Swagger: **No**
- Docker: **No**
- All Features: **No**

---

## ✅ Verification Checklist

After generating a project, check:

### File Structure
- [ ] Project folder created with correct name
- [ ] `backend/` folder exists
- [ ] `frontend/` folder exists (if selected)
- [ ] `README.md` at root
- [ ] `.gitignore` at root
- [ ] `docker-compose.yml` (if Docker enabled)

### Backend Structure
- [ ] `backend/src/controller/` folder
- [ ] `backend/src/modal/` folder
- [ ] `backend/src/view/` folder
- [ ] `backend/src/routes/` folder
- [ ] `backend/src/middleware/` folder
- [ ] `backend/src/config/` folder
- [ ] `backend/src/validation/` folder
- [ ] `backend/package.json`
- [ ] `backend/tsconfig.json`
- [ ] `backend/.env.example`
- [ ] `backend/prisma/schema.prisma` (if using Prisma)

### Frontend Structure (if selected)
- [ ] `frontend/src/components/` folder
- [ ] `frontend/src/pages/` folder
- [ ] `frontend/package.json`
- [ ] `frontend/tsconfig.json`
- [ ] `frontend/vite.config.ts` (for React)

### Generated Files
- [ ] User controller, modal, view, routes (if user module enabled)
- [ ] Auth controller, modal, view, routes (if auth enabled)
- [ ] Swagger config (if enabled)
- [ ] Rate limiting middleware (if enabled)
- [ ] RBAC middleware (if enabled)
- [ ] Redis config (if caching enabled)

---

## 🔍 Manual Testing Steps

### 1. Generate a Project
```bash
npm run dev test-app
```

### 2. Check Generated Files
```bash
cd test-app
tree /F  # Windows
# or
tree     # Unix/Mac
```

### 3. Verify package.json Dependencies

**Backend:**
```bash
cd backend
cat package.json | findstr "express prisma"  # Windows
# or
cat package.json | grep "express\|prisma"    # Unix/Mac
```

**Frontend (if generated):**
```bash
cd ../frontend
cat package.json | findstr "react vite"
```

### 4. Try to Install Dependencies
```bash
cd backend
npm install
# Should install without errors

cd ../frontend
npm install
# Should install without errors
```

### 5. Try to Build
```bash
cd backend
npm run build
# Should compile TypeScript successfully

cd ../frontend
npm run build
# Should build successfully
```

---

## 🐛 Troubleshooting

### Issue: "Cannot find module 'tsx'"
**Solution:**
```bash
npm install
```

### Issue: "Permission denied" on Windows
**Solution:** Not applicable - Windows handles permissions differently. Just use `npm run dev`.

### Issue: CLI exits without prompting
**Solution:** Make sure you provide a project name:
```bash
npm run dev my-app  # ✅ Correct
npm run dev         # ❌ Will exit - needs project name
```

### Issue: "Cannot find module" errors in generated project
**Solution:** The generated project needs its dependencies installed:
```bash
cd my-app/backend
npm install
```

### Issue: TypeScript compilation errors
**Solution:** 
1. Make sure you ran `npm install` in the CLI project
2. Check TypeScript version: `npx tsc --version`
3. Rebuild: `npm run build`

### Issue: Generated files have incorrect imports
**Solution:** This might indicate a bug in template generation. Check the generated files and report the issue.

---

## 📊 Expected Output

When you run `npm run dev my-app`, you should see:

```
🚀 Setting up my-app...

? Choose your backend framework: (Use arrow keys)
  ExpressJS ⭐
  NestJS
  Fastify
  ...

[Interactive prompts continue...]

✅ Project generated successfully!

Next steps:
  cd my-app/backend
  npm install
  npm run dev

  cd ../frontend
  npm install
  npm run dev

📚 API Documentation: http://localhost:3000/docs
```

---

## 🎯 Quick Commands Reference

```bash
# Install dependencies
npm install

# Run in dev mode (no build needed)
npm run dev my-app

# Build TypeScript
npm run build

# Run built version
node dist/index.js my-app

# Link globally for testing
npm link
create-stack-cli my-app
npm unlink -g create-stack-cli
```

---

## 💡 Pro Tips

1. **Test with different names** to ensure folder creation works
2. **Test with different database/ORM combinations**
3. **Test edge cases**: minimal config, all features enabled
4. **Verify generated code compiles** by running `npm run build` in generated projects
5. **Check that dependencies match** what you selected in prompts

---

## 🚀 Ready to Test?

```bash
# 1. Install dependencies
npm install

# 2. Run the CLI
npm run dev my-first-test

# 3. Select options or use defaults

# 4. Verify the generated project
cd my-first-test
dir  # Windows
ls   # Unix/Mac
```

Happy testing! 🎉

