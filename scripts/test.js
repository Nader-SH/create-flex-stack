#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const TEST_PROJECT_NAME = 'test-stack-app';
const TEST_PROJECT_PATH = path.join(process.cwd(), TEST_PROJECT_NAME);

console.log('🧪 Starting Full Test...\n');

try {
  // Step 1: Build
  console.log('📦 Step 1: Building package...');
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Build completed\n');

  // Step 2: Link package locally
  console.log('🔗 Step 2: Linking package locally...');
  try {
    execSync('npm unlink -g create-stack-cli', { stdio: 'ignore' });
  } catch (e) {
    // Ignore if not linked
  }
  execSync('npm link', { stdio: 'inherit' });
  console.log('✅ Package linked\n');

  // Step 3: Clean up any existing test project
  console.log('🧹 Step 3: Cleaning up old test project...');
  if (fs.existsSync(TEST_PROJECT_PATH)) {
    fs.rmSync(TEST_PROJECT_PATH, { recursive: true, force: true });
    console.log('✅ Old test project removed\n');
  } else {
    console.log('✅ No old test project found\n');
  }

  // Step 4: Create test project with default answers
  console.log('🚀 Step 4: Creating test project...');
  console.log('   Using default configuration: Express + PostgreSQL + Prisma + React\n');
  
  // Create a temporary answers file for non-interactive mode
  // For now, we'll use the CLI directly - you can modify this to use stdin
  const testCommand = `echo "test-stack-app\nExpressJS\nPostgreSQL\nPrisma\nReact\nshadcn/ui\nZustand\nZod\nyes\nyes\nyes\nyes\nyes\nyes\nyes\nyes\nyes\nyes" | npx create-stack-cli ${TEST_PROJECT_NAME}`;
  
  // Alternative: Use the CLI programmatically
  // For simplicity, we'll just run the CLI and let user interact
  // Or we can create a test config file
  
  console.log('   Running: create-stack-cli ' + TEST_PROJECT_NAME);
  console.log('   ⚠️  Note: You will need to answer the prompts manually\n');
  console.log('   Or run: npm run test:interactive\n');
  
  // For automated testing, we'll create a simple test
  execSync(`create-stack-cli ${TEST_PROJECT_NAME}`, { 
    stdio: 'inherit',
    cwd: process.cwd()
  });
  
  // Step 5: Verify project structure
  console.log('\n📁 Step 5: Verifying project structure...');
  const requiredFiles = [
    path.join(TEST_PROJECT_PATH, 'package.json'),
    path.join(TEST_PROJECT_PATH, 'README.md'),
    path.join(TEST_PROJECT_PATH, 'backend', 'package.json'),
    path.join(TEST_PROJECT_PATH, 'backend', 'src', 'server.ts'),
  ];
  
  let allFilesExist = true;
  for (const file of requiredFiles) {
    if (fs.existsSync(file)) {
      console.log(`   ✅ ${path.relative(process.cwd(), file)}`);
    } else {
      console.log(`   ❌ ${path.relative(process.cwd(), file)} - MISSING`);
      allFilesExist = false;
    }
  }
  
  if (allFilesExist) {
    console.log('\n✅ Test project created successfully!');
    console.log(`\n📂 Test project location: ${TEST_PROJECT_PATH}`);
    console.log('\n🧹 To clean up, run: npm run test:cleanup\n');
  } else {
    console.log('\n❌ Some files are missing. Test project may be incomplete.');
    process.exit(1);
  }
  
} catch (error) {
  console.error('\n❌ Test failed:', error.message);
  process.exit(1);
}

