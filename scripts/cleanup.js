#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧹 Cleaning up test files...\n');

try {
  // Remove test projects
  const testProjectPatterns = [
    'test-*',
    '*-test',
    '*-app',
    'test-stack-app',
  ];

  let cleaned = false;

  // Get all directories in current folder
  const currentDir = process.cwd();
  const items = fs.readdirSync(currentDir, { withFileTypes: true });

  for (const item of items) {
    if (item.isDirectory()) {
      const dirName = item.name;
      
      // Check if it matches test project patterns
      const isTestProject = testProjectPatterns.some(pattern => {
        if (pattern.includes('*')) {
          const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
          return regex.test(dirName);
        }
        return dirName === pattern;
      });

      if (isTestProject) {
        const fullPath = path.join(currentDir, dirName);
        console.log(`   🗑️  Removing: ${dirName}`);
        fs.rmSync(fullPath, { recursive: true, force: true });
        cleaned = true;
      }
    }
  }

  // Unlink global package
  console.log('\n🔗 Unlinking global package...');
  try {
    execSync('npm unlink -g create-stack-cli', { stdio: 'ignore' });
    console.log('   ✅ Package unlinked');
  } catch (e) {
    console.log('   ℹ️  Package was not linked');
  }

  if (cleaned) {
    console.log('\n✅ Cleanup completed!');
  } else {
    console.log('\n✅ No test projects found to clean up.');
  }
  
} catch (error) {
  console.error('\n❌ Cleanup failed:', error.message);
  process.exit(1);
}

