import { collectProjectConfig } from './prompts';
import { generateProject } from '../generator';
import chalk from 'chalk';

export async function runCLI(): Promise<void> {
  const args = process.argv.slice(2);
  const projectName = args[0];

  if (!projectName) {
    console.error(chalk.red('❌ Error: Project name is required'));
    console.log(chalk.yellow('\nUsage: npx create-stack-cli <project-name>\n'));
    process.exit(1);
  }

  try {
    const config = await collectProjectConfig(projectName);
    await generateProject(config);
    
    console.log(chalk.green('\n✅ Project generated successfully!\n'));
    console.log(chalk.cyan('Next steps:'));
    console.log(chalk.white(`  cd ${projectName}/backend`));
    console.log(chalk.white('  npm install'));
    console.log(chalk.white('  npm run dev'));
    
    if (config.frontend) {
      console.log(chalk.white(`\n  cd ../frontend`));
      console.log(chalk.white('  npm install'));
      console.log(chalk.white('  npm run dev'));
    }
    
    if (config.swagger) {
      console.log(chalk.yellow('\n📚 API Documentation: http://localhost:3000/docs'));
    }
    
    console.log('');
  } catch (error) {
    throw error;
  }
}

