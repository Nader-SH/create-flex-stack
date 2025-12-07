# 🧪 Test the CLI - Quick Guide

## ✅ Fastest Way (3 Steps)

### 1. Run the CLI
```bash
npm run dev my-test-app
```

### 2. Press Enter multiple times
Accept all defaults (they're marked with ⭐)

### 3. Check the result
```bash
dir my-test-app
```

That's it! 🎉

---

## 📋 Step-by-Step Instructions

### Step 1: Start the CLI
```bash
npm run dev my-test-app
```

You'll see:
```
🚀 Setting up my-test-app...

? Choose your backend framework: (Use arrow keys)
❯ ExpressJS ⭐
  NestJS
  Fastify
  ...
```

### Step 2: Select Options (or use defaults)

**Easiest:** Just press **Enter** for each prompt to use defaults:
- ExpressJS (default)
- PostgreSQL (default)  
- Prisma (default)
- Include frontend? **Yes**
- React (default)
- shadcn/ui (default)
- Include state management? **Yes**
- Zustand (default)
- Generate User module? **Yes** (default)
- Generate Auth module? (your choice, default is No)
- Generate Swagger? **Yes** (default)
- Include Docker? **Yes** (default)
- All features: **Yes** (defaults)

### Step 3: Wait for Generation

You'll see progress spinners:
```
✔ Root files generated
✔ Backend generated
✔ Frontend generated
✔ Docker configuration generated
✔ Dependencies installed
```

### Step 4: Verify Success

```bash
# Check project was created
dir my-test-app

# Check backend structure
dir my-test-app\backend\src

# You should see:
# - controller/
# - modal/
# - view/
# - routes/
# - middleware/
# - config/
# - validation/
```

---

## 🎯 What Gets Generated

✅ Backend folder with VMC architecture
✅ Frontend folder (if selected)
✅ package.json files
✅ TypeScript configs
✅ Prisma schema (if using Prisma)
✅ Docker files (if enabled)
✅ README.md
✅ Environment templates

---

## 🚀 Try It Now!

Just run:
```bash
npm run dev my-test-app
```

Then press Enter repeatedly to accept defaults, and watch it generate your project!

---

## 💡 Pro Tips

1. **First time?** Use all defaults - they're the recommended setup
2. **Want to test different options?** Run again with a different name
3. **Test minimal setup?** Say "No" to frontend and optional features
4. **Check the generated code** - it's production-ready!

---

## ❓ Troubleshooting

**"Command not found"**
- Make sure you ran `npm install` first
- You're in the correct directory

**"Permission denied"**
- On Windows: Should work fine
- Check you have write permissions in the current directory

**Generation fails**
- Check that `my-test-app` folder doesn't already exist
- Make sure you have enough disk space

Ready? Go ahead and run:
```bash
npm run dev my-test-app
```

🎉 Happy testing!

