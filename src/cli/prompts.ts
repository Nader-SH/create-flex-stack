import inquirer from 'inquirer';
import {
  ProjectConfig,
  BackendFramework,
  Database,
  ORM,
  FrontendFramework,
  UILibrary,
  StateManagement,
  ValidationLibrary,
  TestingFramework,
} from '../types';
import {
  BACKEND_OPTIONS,
  DATABASE_OPTIONS,
  getORMOptions,
  FRONTEND_OPTIONS,
  getUILibraryOptions,
  getStateManagementOptions,
  getValidationOptions,
  TESTING_OPTIONS,
} from '../utils/constants';
import chalk from 'chalk';

export async function collectProjectConfig(projectName: string): Promise<ProjectConfig> {
  console.log(chalk.blue(`\n🚀 Setting up ${projectName}...\n`));

  // Backend selection
  const { backend } = await inquirer.prompt<{ backend: BackendFramework }>({
    type: 'list',
    name: 'backend',
    message: 'Choose your backend framework:',
    choices: BACKEND_OPTIONS.map((opt) => ({
      name: opt.name,
      value: opt.value,
    })),
    default: BACKEND_OPTIONS.find((opt) => opt.default)?.value,
  });

  // Database selection
  const { database } = await inquirer.prompt<{ database: Database }>({
    type: 'list',
    name: 'database',
    message: 'Choose your database:',
    choices: DATABASE_OPTIONS.map((opt) => ({
      name: opt.name,
      value: opt.value,
    })),
    default: DATABASE_OPTIONS.find((opt) => opt.default)?.value,
  });

  // ORM selection (filtered by database)
  const ormOptions = getORMOptions(database);
  const { orm } = await inquirer.prompt<{ orm: ORM }>({
    type: 'list',
    name: 'orm',
    message: 'Choose your ORM:',
    choices: ormOptions.map((opt) => ({
      name: opt.name,
      value: opt.value,
    })),
    default: ormOptions.find((opt) => opt.default)?.value,
  });

  // Frontend selection
  const { includeFrontend } = await inquirer.prompt<{ includeFrontend: boolean }>({
    type: 'confirm',
    name: 'includeFrontend',
    message: 'Include frontend?',
    default: true,
  });

  let frontend: FrontendFramework | null = null;
  let uiLibrary: UILibrary | null = null;
  let stateManagement: StateManagement | null = null;

  if (includeFrontend) {
    const { frontendFramework } = await inquirer.prompt<{ frontendFramework: FrontendFramework }>({
      type: 'list',
      name: 'frontendFramework',
      message: 'Choose your frontend framework:',
      choices: FRONTEND_OPTIONS.map((opt) => ({
        name: opt.name,
        value: opt.value,
      })),
      default: FRONTEND_OPTIONS.find((opt) => opt.default)?.value,
    });
    frontend = frontendFramework;

    // UI Library
    if (frontend) {
      const uiOptions = getUILibraryOptions(frontend);
      const { ui } = await inquirer.prompt<{ ui: UILibrary }>({
        type: 'list',
        name: 'ui',
        message: 'Choose your UI library:',
        choices: uiOptions.map((opt) => ({
          name: opt.name,
          value: opt.value,
        })),
        default: uiOptions.find((opt) => opt.default)?.value,
      });
      uiLibrary = ui;

      // State Management
      const stateOptions = getStateManagementOptions(frontend);
      if (stateOptions.length > 0) {
        const { useStateManagement } = await inquirer.prompt<{ useStateManagement: boolean }>({
          type: 'confirm',
          name: 'useStateManagement',
          message: 'Include state management?',
          default: true,
        });

        if (useStateManagement) {
          const { stateMgmt } = await inquirer.prompt<{ stateMgmt: StateManagement }>({
            type: 'list',
            name: 'stateMgmt',
            message: 'Choose state management library:',
            choices: stateOptions.map((opt) => ({
              name: opt.name,
              value: opt.value,
            })),
            default: stateOptions.find((opt) => opt.default)?.value,
          });
          stateManagement = stateMgmt;
        }
      }
    }
  }

  // Validation library
  const validationOptions = getValidationOptions(backend);
  const { validation } = await inquirer.prompt<{ validation: ValidationLibrary }>({
    type: 'list',
    name: 'validation',
    message: 'Choose validation library:',
    choices: validationOptions.map((opt) => ({
      name: opt.name,
      value: opt.value,
    })),
    default: validationOptions.find((opt) => opt.default)?.value,
  });

  // Modules
  const { userModule } = await inquirer.prompt<{ userModule: boolean }>({
    type: 'confirm',
    name: 'userModule',
    message: 'Generate User module?',
    default: true,
  });

  const { authModule } = await inquirer.prompt<{ authModule: boolean }>({
    type: 'confirm',
    name: 'authModule',
    message: 'Generate Auth module (JWT, refresh tokens)?',
    default: false,
  });

  // Swagger
  const { swagger } = await inquirer.prompt<{ swagger: boolean }>({
    type: 'confirm',
    name: 'swagger',
    message: 'Generate Swagger documentation?',
    default: true,
  });

  // Docker
  const { docker } = await inquirer.prompt<{ docker: boolean }>({
    type: 'confirm',
    name: 'docker',
    message: 'Include Docker + docker-compose?',
    default: true,
  });

  // CI/CD
  const { cicd } = await inquirer.prompt<{ cicd: boolean }>({
    type: 'confirm',
    name: 'cicd',
    message: 'Include CI/CD (GitHub Actions)?',
    default: false,
  });

  // Testing
  const { testing } = await inquirer.prompt<{ testing: TestingFramework }>({
    type: 'list',
    name: 'testing',
    message: 'Choose testing framework:',
    choices: TESTING_OPTIONS.map((opt) => ({
      name: opt.name,
      value: opt.value,
    })),
    default: TESTING_OPTIONS.find((opt) => opt.default)?.value,
  });

  // Additional Features
  const { fileUpload } = await inquirer.prompt<{ fileUpload: boolean }>({
    type: 'confirm',
    name: 'fileUpload',
    message: 'Include File Upload module?',
    default: true,
  });

  const { rateLimiting } = await inquirer.prompt<{ rateLimiting: boolean }>({
    type: 'confirm',
    name: 'rateLimiting',
    message: 'Include Rate Limiting?',
    default: true,
  });

  const { caching } = await inquirer.prompt<{ caching: boolean }>({
    type: 'confirm',
    name: 'caching',
    message: 'Include Caching Layer (Redis)?',
    default: true,
  });

  const { rbac } = await inquirer.prompt<{ rbac: boolean }>({
    type: 'confirm',
    name: 'rbac',
    message: 'Include RBAC / ACL?',
    default: true,
  });

  return {
    projectName,
    backend,
    database,
    orm,
    frontend,
    uiLibrary,
    stateManagement,
    validation,
    modules: {
      user: userModule,
      auth: authModule,
    },
    swagger,
    docker,
    cicd,
    testing,
    features: {
      fileUpload,
      rateLimiting,
      caching,
      rbac,
    },
  };
}

