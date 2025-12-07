import { ProjectConfig } from '../types';
import * as fs from 'fs-extra';
import * as path from 'path';

export async function generateRootFiles(config: ProjectConfig): Promise<void> {
  const rootPath = path.join(process.cwd(), config.projectName);
  await fs.ensureDir(rootPath);

  // Generate root README.md
  await generateRootREADME(config, rootPath);

  // Generate .gitignore
  await generateGitignore(rootPath);

  // Generate root .env.example if needed
  if (config.docker) {
    await generateRootEnvExample(config, rootPath);
  }
}

async function generateRootREADME(config: ProjectConfig, rootPath: string): Promise<void> {
  const readme = `# ${config.projectName}

Fullstack TypeScript application generated with create-stack-cli.

## 🚀 Quick Start

### Backend

\`\`\`bash
cd backend
npm install
npm run dev
\`\`\`

${config.frontend ? `### Frontend

\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`` : ''}

${config.docker ? `### Docker

\`\`\`bash
docker-compose up -d
\`\`\`` : ''}

## 📁 Project Structure

\`\`\`
${config.projectName}/
├── backend/          # Backend API (${config.backend})
${config.frontend ? '├── frontend/         # Frontend application (' + config.frontend + ')\n' : ''}${config.docker ? '├── docker-compose.yml  # Docker configuration\n' : ''}└── README.md        # This file
\`\`\`

## 🛠 Tech Stack

- **Backend**: ${config.backend}
- **Database**: ${config.database}
- **ORM**: ${config.orm}
- **Validation**: ${config.validation}
${config.frontend ? `- **Frontend**: ${config.frontend}` : ''}
${config.uiLibrary ? `- **UI Library**: ${config.uiLibrary}` : ''}
${config.stateManagement ? `- **State Management**: ${config.stateManagement}` : ''}

${config.swagger ? '## 📚 API Documentation\n\nSwagger documentation available at: http://localhost:3000/docs\n' : ''}

## 📝 Features

${config.modules.user ? '- ✅ User module\n' : ''}${config.modules.auth ? '- ✅ Authentication module (JWT + Refresh tokens)\n' : ''}${config.features.fileUpload ? '- ✅ File upload module\n' : ''}${config.features.rateLimiting ? '- ✅ Rate limiting\n' : ''}${config.features.caching ? '- ✅ Caching layer (Redis)\n' : ''}${config.features.rbac ? '- ✅ RBAC / ACL\n' : ''}${config.testing !== undefined ? `- ✅ Testing setup (${config.testing})\n` : ''}

## 📄 License

MIT
`;

  await fs.writeFile(path.join(rootPath, 'README.md'), readme);
}

async function generateGitignore(rootPath: string): Promise<void> {
  const gitignore = `# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*

# Environment variables
.env
.env.local
.env.*.local

# Build outputs
dist/
build/
*.tsbuildinfo

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Testing
coverage/
.nyc_output/

# Logs
logs/
*.log

# Docker
.docker/

# Uploads
uploads/
temp/
`;

  await fs.writeFile(path.join(rootPath, '.gitignore'), gitignore);
}

async function generateRootEnvExample(config: ProjectConfig, rootPath: string): Promise<void> {
  // Root .env.example is optional, mainly for docker-compose overrides
  const envExample = `# Root environment variables (used by docker-compose)
COMPOSE_PROJECT_NAME=${config.projectName}
`;

  await fs.writeFile(path.join(rootPath, '.env.example'), envExample);
}

