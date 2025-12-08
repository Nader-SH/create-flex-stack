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

### 1. Install Dependencies

\`\`\`bash
cd backend
npm install
\`\`\`

### 2. Database Setup

${getDatabaseSetupInstructions(config)}

### 3. Environment Variables

Copy \`.env.example\` to \`.env\` and update with your database credentials:

\`\`\`bash
cp .env.example .env
\`\`\`

### 4. Run Database Migrations

${getMigrationInstructions(config)}

### 5. Start Development Server

\`\`\`bash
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

function getDatabaseSetupInstructions(config: ProjectConfig): string {
  const db = config.database.toLowerCase();
  const orm = config.orm.toLowerCase();

  if (db === 'postgresql') {
    return `#### PostgreSQL Setup

**Option 1: Using Docker (Recommended)**
\`\`\`bash
docker run --name postgres-${config.projectName} \\
  -e POSTGRES_USER=postgres \\
  -e POSTGRES_PASSWORD=postgres \\
  -e POSTGRES_DB=${config.projectName} \\
  -p 5432:5432 \\
  -d postgres:latest
\`\`\`

**Option 2: Local Installation**
1. Install PostgreSQL from https://www.postgresql.org/download/
2. Create a database:
   \`\`\`bash
   createdb ${config.projectName}
   \`\`\`

**Connection String Format:**
\`\`\`
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/${config.projectName}?schema=public"
\`\`\``;
  } else if (db === 'mysql' || db === 'mariadb') {
    return `#### ${db === 'mysql' ? 'MySQL' : 'MariaDB'} Setup

**Option 1: Using Docker (Recommended)**
\`\`\`bash
docker run --name ${db}-${config.projectName} \\
  -e MYSQL_ROOT_PASSWORD=root \\
  -e MYSQL_DATABASE=${config.projectName} \\
  -e MYSQL_USER=user \\
  -e MYSQL_PASSWORD=password \\
  -p 3306:3306 \\
  -d ${db === 'mysql' ? 'mysql:latest' : 'mariadb:latest'}
\`\`\`

**Option 2: Local Installation**
1. Install ${db === 'mysql' ? 'MySQL' : 'MariaDB'} from https://www.mysql.com/downloads/ or https://mariadb.org/download/
2. Create a database:
   \`\`\`sql
   CREATE DATABASE ${config.projectName};
   \`\`\`

**Connection String Format:**
\`\`\`
DATABASE_URL="mysql://user:password@localhost:3306/${config.projectName}"
\`\`\``;
  } else if (db === 'sqlite') {
    return `#### SQLite Setup

SQLite doesn't require a separate server. The database file will be created automatically.

**Connection String Format:**
\`\`\`
DATABASE_URL="file:./dev.db"
\`\`\``;
  } else if (db === 'mongodb') {
    return `#### MongoDB Setup

**Option 1: Using Docker (Recommended)**
\`\`\`bash
docker run --name mongodb-${config.projectName} \\
  -e MONGO_INITDB_ROOT_USERNAME=admin \\
  -e MONGO_INITDB_ROOT_PASSWORD=admin \\
  -e MONGO_INITDB_DATABASE=${config.projectName} \\
  -p 27017:27017 \\
  -d mongo:latest
\`\`\`

**Option 2: Local Installation**
1. Install MongoDB from https://www.mongodb.com/try/download/community
2. Start MongoDB service

**Connection String Format:**
\`\`\`
MONGODB_URI="mongodb://admin:admin@localhost:27017/${config.projectName}?authSource=admin"
\`\`\``;
  } else {
    return `#### ${config.database} Setup

Please refer to the official ${config.database} documentation for setup instructions.

**Connection String:**
Update the \`.env\` file with your ${config.database} connection string.`;
  }
}

function getMigrationInstructions(config: ProjectConfig): string {
  const orm = config.orm.toLowerCase();

  if (orm === 'prisma') {
    return `\`\`\`bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio to view data
npx prisma studio
\`\`\``;
  } else if (orm === 'typeorm') {
    return `\`\`\`bash
# Run migrations
npm run migration:run
\`\`\``;
  } else if (orm === 'sequelize') {
    return `\`\`\`bash
# Run migrations
npx sequelize-cli db:migrate
\`\`\``;
  } else if (orm === 'drizzle') {
    return `\`\`\`bash
# Run migrations
npm run db:migrate
\`\`\``;
  } else if (orm === 'knex') {
    return `\`\`\`bash
# Run migrations
npx knex migrate:latest
\`\`\``;
  } else if (orm === 'mongoose') {
    return `\`\`\`bash
# MongoDB with Mongoose doesn't require migrations
# The connection will be established automatically when the server starts
\`\`\``;
  } else {
    return `\`\`\`bash
# Follow your ORM's migration instructions
\`\`\``;
  }
}

