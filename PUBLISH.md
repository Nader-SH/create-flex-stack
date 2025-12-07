# Publish to NPM 🚀

## ✅ Name Available!

The name `create-stack-cli` is available on npm.

## Quick Steps

### 1️⃣ Update package.json (Important!)

Open `package.json` and replace:
- `YOUR_USERNAME` → Your GitHub username

### 2️⃣ Publish

```bash
# Login to npm
npm login

# Build the project
npm run build

# Verify before publishing
npm pack --dry-run

# Publish
npm publish
```

## After Publishing

Users can install and use:
```bash
npx create-stack-cli my-app
```

## Updating Versions

For future updates:
```bash
npm version patch  # 1.0.0 -> 1.0.1
npm publish
```
