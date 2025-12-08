#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const TEST_PROJECT_NAME = 'test-stack-app';

console.log('🧪 Starting Interactive Test...\n');
console.log('This will:');
console.log('  1. Build the package');
console.log('  2. Link it globally');
console.log('  3. Run the CLI interactively');
console.log('  4. You can answer the prompts manually\n');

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
  const TEST_PROJECT_PATH = path.join(process.cwd(), TEST_PROJECT_NAME);
  console.log('🧹 Step 3: Cleaning up old test project...');
  if (fs.existsSync(TEST_PROJECT_PATH)) {
    fs.rmSync(TEST_PROJECT_PATH, { recursive: true, force: true });
    console.log('✅ Old test project removed\n');
  } else {
    console.log('✅ No old test project found\n');
  }

  // Step 4: Run CLI interactively
  console.log('🚀 Step 4: Running CLI interactively...');
  console.log('   Answer the prompts to create your test project\n');
  
  execSync(`create-stack-cli ${TEST_PROJECT_NAME}`, { 
    stdio: 'inherit',
    cwd: process.cwd()
  });
  
  console.log('\n✅ Test completed!');
  console.log(`\n📂 Test project location: ${path.join(process.cwd(), TEST_PROJECT_NAME)}`);
  console.log('\n🧹 To clean up, run: npm run test:cleanup\n');
  
} catch (error) {
  console.error('\n❌ Test failed:', error.message);
  process.exit(1);
}

