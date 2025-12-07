import chalk from 'chalk';

export function handleError(error: unknown): void {
  if (error instanceof Error) {
    console.error(chalk.red('\n❌ Error:'), error.message);
    if (process.env.DEBUG && error.stack) {
      console.error(chalk.gray(error.stack));
    }
  } else {
    console.error(chalk.red('\n❌ An unknown error occurred'));
  }
}

