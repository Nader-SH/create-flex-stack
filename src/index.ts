#!/usr/bin/env node

import { runCLI } from './cli';
import { handleError } from './utils/errorHandler';

async function main() {
  try {
    await runCLI();
  } catch (error) {
    handleError(error);
    process.exit(1);
  }
}

main();

