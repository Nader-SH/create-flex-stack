# Test the CLI Now! 🚀

## Step 1: Run the CLI
```bash
npm run dev my-test-app
```

This will:
- Start the interactive CLI
- Ask you questions about what to generate
- Create a project folder called `my-test-app`

## Step 2: Use Default Options (Easiest)

When prompted, just press **Enter** to accept defaults:
- Backend: **ExpressJS** ⭐ (default)
- Database: **PostgreSQL** ⭐ (default)
- ORM: **Prisma** ⭐ (default)
- Frontend: **Yes** → **React** ⭐ (default)
- UI Library: **shadcn/ui** ⭐ (default)
- State Management: **Yes** → **Zustand** ⭐ (default)
- All other features: **Yes** (defaults)

## Step 3: Verify It Works

After generation completes, check:

```bash
# See the generated project
dir my-test-app

# Check backend structure
dir my-test-app\backend\src

# Check frontend structure
dir my-test-app\frontend\src

# Verify files were created
dir my-test-app\backend\package.json
dir my-test-app\frontend\package.json
```

## Quick Test Command

Run this single command:

```bash
npm run dev my-test-app
```

Then press Enter multiple times to accept all defaults!

## What to Expect

You should see:
```
🚀 Setting up my-test-app...

? Choose your backend framework: ExpressJS ⭐
? Choose your database: PostgreSQL ⭐
...
✅ Project generated successfully!

Next steps:
  cd my-test-app/backend
  npm install
  npm run dev
```

## Troubleshooting

**Issue: Command not found**
- Make sure you're in the project directory
- Run `npm install` first

**Issue: Errors during generation**
- Check that you have write permissions
- Make sure the project name doesn't already exist

Ready? Run this now:
```bash
npm run dev my-test-app
```

