import { ProjectConfig } from '../types';
import * as fs from 'fs-extra';
import * as path from 'path';
import execa from 'execa';

export async function generateFrontend(config: ProjectConfig): Promise<void> {
  if (!config.frontend) return;

  const rootPath = path.join(process.cwd(), config.projectName);
  const frontendPath = path.join(rootPath, 'frontend');
  await fs.ensureDir(frontendPath);

  switch (config.frontend) {
    case 'react':
      await generateReactApp(config, frontendPath);
      break;
    case 'nextjs':
      await generateNextJSApp(config, frontendPath);
      break;
    case 'vue3':
      await generateVue3App(config, frontendPath);
      break;
    case 'nuxt3':
      await generateNuxt3App(config, frontendPath);
      break;
    case 'angular':
      await generateAngularApp(config, frontendPath);
      break;
    default:
      throw new Error(`Unsupported frontend: ${config.frontend}`);
  }
}

async function generateReactApp(config: ProjectConfig, frontendPath: string): Promise<void> {
  // Create package.json
  const packageJson = {
    name: `${config.projectName}-frontend`,
    version: '1.0.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'tsc && vite build',
      preview: 'vite preview',
      lint: 'eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0',
    },
    dependencies: {
      react: '^18.2.0',
      'react-dom': '^18.2.0',
      'react-router-dom': '^6.21.0',
    },
    devDependencies: {
      '@types/react': '^18.2.43',
      '@types/react-dom': '^18.2.17',
      '@typescript-eslint/eslint-plugin': '^6.14.0',
      '@typescript-eslint/parser': '^6.14.0',
      '@vitejs/plugin-react': '^4.2.1',
      eslint: '^8.55.0',
      'eslint-plugin-react-hooks': '^4.6.0',
      'eslint-plugin-react-refresh': '^0.4.5',
      typescript: '^5.3.3',
      vite: '^5.0.8',
    },
  };

  // Add UI library
  if (config.uiLibrary === 'tailwind' || config.uiLibrary === 'shadcn') {
    (packageJson.devDependencies as Record<string, string>)['tailwindcss'] = '^3.3.6';
    (packageJson.devDependencies as Record<string, string>)['autoprefixer'] = '^10.4.16';
    (packageJson.devDependencies as Record<string, string>)['postcss'] = '^8.4.32';
    if (config.uiLibrary === 'shadcn') {
      (packageJson.dependencies as Record<string, string>)['class-variance-authority'] = '^0.7.0';
      (packageJson.dependencies as Record<string, string>)['clsx'] = '^2.0.0';
      (packageJson.dependencies as Record<string, string>)['tailwind-merge'] = '^2.2.0';
    }
  }

  // Add state management
  if (config.stateManagement === 'zustand') {
    (packageJson.dependencies as Record<string, string>)['zustand'] = '^4.4.7';
  } else if (config.stateManagement === 'redux') {
    (packageJson.dependencies as Record<string, string>)['@reduxjs/toolkit'] = '^2.0.1';
    (packageJson.dependencies as Record<string, string>)['react-redux'] = '^9.0.4';
  }

  await fs.writeFile(path.join(frontendPath, 'package.json'), JSON.stringify(packageJson, null, 2));

  // Create basic structure
  const srcPath = path.join(frontendPath, 'src');
  await fs.ensureDir(srcPath);
  await fs.ensureDir(path.join(srcPath, 'components'));
  await fs.ensureDir(path.join(srcPath, 'pages'));
  await fs.ensureDir(path.join(srcPath, 'hooks'));
  if (config.stateManagement) {
    await fs.ensureDir(path.join(srcPath, 'store'));
  }

  // Create index.html
  const indexHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${config.projectName}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;

  await fs.writeFile(path.join(frontendPath, 'index.html'), indexHtml);

  // Create main.tsx
  const mainTsx = `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`;

  await fs.writeFile(path.join(srcPath, 'main.tsx'), mainTsx);

  // Create App.tsx
  const appTsx = `import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;`;

  await fs.writeFile(path.join(srcPath, 'App.tsx'), appTsx);

  // Create Home page
  const homeTsx = `function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Welcome to ${config.projectName}</h1>
        <p className="text-gray-600">Built with React + Vite</p>
      </div>
    </div>
  );
}

export default Home;`;

  await fs.writeFile(path.join(srcPath, 'pages', 'Home.tsx'), homeTsx);

  // Create index.css
  let indexCss = `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
`;

  if (config.uiLibrary === 'tailwind' || config.uiLibrary === 'shadcn') {
    indexCss = `@tailwind base;
@tailwind components;
@tailwind utilities;
`;
    // Create tailwind config
    const tailwindConfig = `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}`;

    await fs.writeFile(path.join(frontendPath, 'tailwind.config.js'), tailwindConfig);

    const postcssConfig = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`;

    await fs.writeFile(path.join(frontendPath, 'postcss.config.js'), postcssConfig);
  }

  await fs.writeFile(path.join(srcPath, 'index.css'), indexCss);

  // Create vite config
  const viteConfig = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})`;

  await fs.writeFile(path.join(frontendPath, 'vite.config.ts'), viteConfig);

  // Create tsconfig.json
  const tsconfig = {
    compilerOptions: {
      target: 'ES2020',
      useDefineForClassFields: true,
      lib: ['ES2020', 'DOM', 'DOM.Iterable'],
      module: 'ESNext',
      skipLibCheck: true,
      moduleResolution: 'bundler',
      allowImportingTsExtensions: true,
      resolveJsonModule: true,
      isolatedModules: true,
      noEmit: true,
      jsx: 'react-jsx',
      strict: true,
      noUnusedLocals: true,
      noUnusedParameters: true,
      noFallthroughCasesInSwitch: true,
    },
    include: ['src'],
    references: [{ path: './tsconfig.node.json' }],
  };

  await fs.writeFile(path.join(frontendPath, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

  const tsconfigNode = {
    compilerOptions: {
      composite: true,
      skipLibCheck: true,
      module: 'ESNext',
      moduleResolution: 'bundler',
      allowSyntheticDefaultImports: true,
    },
    include: ['vite.config.ts'],
  };

  await fs.writeFile(path.join(frontendPath, 'tsconfig.node.json'), JSON.stringify(tsconfigNode, null, 2));
}

async function generateNextJSApp(config: ProjectConfig, frontendPath: string): Promise<void> {
  // For Next.js, we'll use create-next-app via CLI
  // For now, create basic structure
  throw new Error('Next.js generator will use create-next-app CLI. Implementation coming soon.');
}

async function generateVue3App(config: ProjectConfig, frontendPath: string): Promise<void> {
  // Basic Vue 3 setup
  throw new Error('Vue 3 generator is not yet fully implemented. Please use React for now.');
}

async function generateNuxt3App(config: ProjectConfig, frontendPath: string): Promise<void> {
  throw new Error('Nuxt 3 generator is not yet fully implemented. Please use React for now.');
}

async function generateAngularApp(config: ProjectConfig, frontendPath: string): Promise<void> {
  throw new Error('Angular generator is not yet fully implemented. Please use React for now.');
}

