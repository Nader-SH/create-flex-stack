import { ProjectConfig } from '../types';
import { generateBackend } from './backend';
import { generateFrontend } from './frontend';
import { generateDockerFiles } from './docker';
import { generateRootFiles } from './root';
import { installDependencies } from './install';
import ora from 'ora';

export async function generateProject(config: ProjectConfig): Promise<void> {
  const spinner = ora('Generating project structure...').start();

  try {
    // Generate root files
    await generateRootFiles(config);
    spinner.succeed('Root files generated');

    // Generate backend
    spinner.start('Generating backend...');
    await generateBackend(config);
    spinner.succeed('Backend generated');

    // Generate frontend if selected
    if (config.frontend) {
      spinner.start('Generating frontend...');
      await generateFrontend(config);
      spinner.succeed('Frontend generated');
    }

    // Generate Docker files if selected
    if (config.docker) {
      spinner.start('Generating Docker configuration...');
      await generateDockerFiles(config);
      spinner.succeed('Docker configuration generated');
    }

    // Install dependencies
    spinner.start('Installing dependencies...');
    await installDependencies(config);
    spinner.succeed('Dependencies installed');

    // Run migrations if SQL ORM
    if (['prisma', 'sequelize', 'typeorm', 'drizzle', 'knex'].includes(config.orm) && 
        ['postgresql', 'mysql', 'mariadb', 'sqlite', 'sqlserver'].includes(config.database)) {
      spinner.start('Running database migrations...');
      // Migration will be handled in backend generator
      spinner.succeed('Database migrations ready');
    }
  } catch (error) {
    spinner.fail('Generation failed');
    throw error;
  }
}

