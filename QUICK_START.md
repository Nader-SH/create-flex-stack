# Quick Start - Testing the CLI

## Fastest Way to Test

```bash
# 1. Install dependencies (if not already done)
npm install

# 2. Run the CLI directly with tsx (no build needed)
npm run dev my-test-app
```

## Step-by-Step Test

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the CLI
```bash
npm run dev test-app
```

### 3. Follow the Prompts

Select options or press Enter for defaults:

```
🚀 Setting up test-app...

? Choose your backend framework: ExpressJS ⭐
? Choose your database: PostgreSQL ⭐
? Choose your ORM: Prisma ⭐
? Include frontend? Yes
? Choose your frontend framework: React ⭐
? Choose your UI library: shadcn/ui ⭐
? Include state management? Yes
? Choose state management library: Zustand ⭐
? Generate User module? Yes
? Generate Auth module (JWT, refresh tokens)? Yes
? Generate Swagger documentation? Yes
? Include Docker + docker-compose? Yes
? Include CI/CD (GitHub Actions)? No
? Choose testing framework: Jest ⭐
? Include File Upload module? Yes
? Include Rate Limiting? Yes
? Include Caching Layer (Redis)? Yes
? Include RBAC / ACL? Yes
```

### 4. Verify Generation

```bash
cd test-app
tree -L 3  # or use: ls -R
```

You should see:
```
test-app/
├── backend/
│   ├── src/
│   │   ├── controller/
│   │   ├── modal/
│   │   ├── view/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── config/
│   │   └── validation/
│   ├── prisma/
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml
└── README.md
```

### 5. Test Backend (Optional)

```bash
cd backend
npm install
npm run build  # Should compile successfully
```

### 6. Test Frontend (Optional)

```bash
cd ../frontend
npm install
npm run build  # Should compile successfully
```

## Common Issues

**Issue:** "Cannot find module 'tsx'"
```bash
npm install
```

**Issue:** "Permission denied"
- On Unix/Mac: Not needed for `npm run dev`
- On Windows: Should work fine

**Issue:** CLI exits immediately
- Make sure you're providing a project name: `npm run dev my-app`
- Or the CLI will prompt for input

## Testing Different Configurations

### Minimal Backend Only
```bash
npm run dev minimal-backend
# Select: Express, PostgreSQL, Prisma
# Include Frontend: No
# Disable all optional features
```

### Full Stack with MongoDB
```bash
npm run dev mongodb-app
# Select: Express, MongoDB, Mongoose
# Include Frontend: Yes, React
```

## What to Check

✅ Project folder is created
✅ Backend structure is correct (VMC architecture)
✅ Frontend structure is correct
✅ package.json files have correct dependencies
✅ Prisma schema is generated (if using Prisma)
✅ Docker files are created (if enabled)
✅ .env.example files exist
✅ README.md is generated

That's it! 🎉

