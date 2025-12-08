#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Import the generator directly
const { generateProject } = require('../dist/generator');

const TEST_PROJECT_NAME = 'test-stack-app';
const TEST_PROJECT_PATH = path.join(process.cwd(), TEST_PROJECT_NAME);

// Default test configuration
const testConfig = {
  projectName: TEST_PROJECT_NAME,
  backend: 'express',
  database: 'postgresql',
  orm: 'prisma',
  frontend: 'react',
  uiLibrary: 'shadcn/ui',
  stateManagement: 'zustand',
  validation: 'zod',
  modules: {
    user: true,
    auth: true,
  },
  swagger: true,
  docker: true,
  cicd: false,
  testing: 'jest',
  features: {
    fileUpload: true,
    rateLimiting: true,
    caching: false, // Skip Redis for faster test
    rbac: true,
  },
};

console.log('🧪 Starting Automated Test...\n');

async function runTest() {
  try {
    // Step 1: Build
    console.log('📦 Step 1: Building package...');
    execSync('npm run build', { stdio: 'inherit' });
    console.log('✅ Build completed\n');

    // Step 2: Clean up any existing test project
    console.log('🧹 Step 2: Cleaning up old test project...');
    if (fs.existsSync(TEST_PROJECT_PATH)) {
      fs.rmSync(TEST_PROJECT_PATH, { recursive: true, force: true });
      console.log('✅ Old test project removed\n');
    } else {
      console.log('✅ No old test project found\n');
    }

    // Step 3: Generate test project
    console.log('🚀 Step 3: Generating test project...');
    console.log('   Configuration:');
    console.log(`   - Backend: ${testConfig.backend}`);
    console.log(`   - Database: ${testConfig.database}`);
    console.log(`   - ORM: ${testConfig.orm}`);
    console.log(`   - Frontend: ${testConfig.frontend}`);
    console.log(`   - UI Library: ${testConfig.uiLibrary}`);
    console.log(`   - State Management: ${testConfig.stateManagement}`);
    console.log(`   - Validation: ${testConfig.validation}\n`);

    await generateProject(testConfig);
    
    console.log('\n✅ Project generated successfully!\n');

    // Step 4: Verify project structure
    console.log('📁 Step 4: Verifying project structure...');
    const requiredFiles = [
      path.join(TEST_PROJECT_PATH, 'package.json'),
      path.join(TEST_PROJECT_PATH, 'README.md'),
      path.join(TEST_PROJECT_PATH, 'backend', 'package.json'),
      path.join(TEST_PROJECT_PATH, 'backend', 'src', 'server.ts'),
      path.join(TEST_PROJECT_PATH, 'backend', 'src', 'controller', 'user.controller.ts'),
      path.join(TEST_PROJECT_PATH, 'backend', 'src', 'modal', 'user.modal.ts'),
      path.join(TEST_PROJECT_PATH, 'backend', '.env.example'),
    ];

    if (testConfig.frontend) {
      requiredFiles.push(
        path.join(TEST_PROJECT_PATH, 'frontend', 'package.json'),
        path.join(TEST_PROJECT_PATH, 'frontend', 'src', 'App.tsx')
      );
    }

    if (testConfig.docker) {
      requiredFiles.push(
        path.join(TEST_PROJECT_PATH, 'docker-compose.yml')
      );
    }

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
      console.log('\n✅ All required files exist!');
      console.log(`\n📂 Test project location: ${TEST_PROJECT_PATH}`);
      console.log('\n🧹 To clean up, run: npm run test:cleanup\n');
      process.exit(0);
    } else {
      console.log('\n❌ Some files are missing. Test project may be incomplete.');
      process.exit(1);
    }

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    if (error.stack) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

runTest();

