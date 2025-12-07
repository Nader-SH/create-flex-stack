import { ProjectConfig } from '../types';
import * as path from 'path';
import { execa } from 'execa';
import chalk from 'chalk';
import ora from 'ora';

export async function installDependencies(config: ProjectConfig): Promise<void> {
  const rootPath = path.join(process.cwd(), config.projectName);
  const backendPath = path.join(rootPath, 'backend');
  
  // Install backend dependencies
  const backendSpinner = ora('Installing backend dependencies...').start();
  try {
    await execa('npm', ['install'], {
      cwd: backendPath,
      stdio: 'pipe',
    });
    backendSpinner.succeed('Backend dependencies installed');
  } catch (error) {
    backendSpinner.fail('Backend dependencies installation failed');
    console.log(chalk.yellow('You can install manually by running: cd backend && npm install'));
  }

  // Install frontend dependencies if frontend exists
  if (config.frontend) {
    const frontendPath = path.join(rootPath, 'frontend');
    const frontendSpinner = ora('Installing frontend dependencies...').start();
    try {
      await execa('npm', ['install'], {
        cwd: frontendPath,
        stdio: 'pipe',
      });
      frontendSpinner.succeed('Frontend dependencies installed');
    } catch (error) {
      frontendSpinner.fail('Frontend dependencies installation failed');
      console.log(chalk.yellow('You can install manually by running: cd frontend && npm install'));
    }
  }

  // Run database migrations if SQL ORM
  if (['prisma', 'sequelize', 'typeorm', 'drizzle', 'knex'].includes(config.orm)) {
    const sqlDbs = ['postgresql', 'mysql', 'mariadb', 'sqlite', 'sqlserver'];
    if (sqlDbs.includes(config.database)) {
      const migrationSpinner = ora('Setting up database migrations...').start();
      try {
        if (config.orm === 'prisma') {
          // Generate Prisma client
          await execa('npx', ['prisma', 'generate'], {
            cwd: backendPath,
            stdio: 'pipe',
          });
          migrationSpinner.succeed('Prisma client generated');
          console.log(chalk.cyan('💡 Run "npx prisma migrate dev" to create and apply migrations'));
        } else if (config.orm === 'typeorm') {
          migrationSpinner.succeed('TypeORM migrations ready');
          console.log(chalk.cyan('💡 Run "npm run migration:run" to apply migrations'));
        } else {
          migrationSpinner.succeed('Database migrations ready');
        }
      } catch (error) {
        migrationSpinner.fail('Migration setup failed');
        console.log(chalk.yellow('You can run migrations manually later'));
      }
    }
  }
}

