import chalk from 'chalk';
import ora from 'ora';

export const showHeader = () => {
  console.log(chalk.cyan.bold('\n==============================='));
  console.log(chalk.cyan.bold('🐱 Welcome to GittyCat!'));
  console.log(chalk.gray('Your friendly CLI Git assistant.'));
  console.log(chalk.cyan.bold('===============================\n'));
};

export const showSuccess = (message) => {
  console.log(chalk.green(`\n😺 Purrfect! ${message}\n`));
};

export const showError = (message) => {
  console.log(chalk.red(`\n🐾 Oops! ${message}\n`));
};

export const showWarning = (message) => {
  console.log(chalk.yellow(`\n⚠️  WARNING: ${message}\n`));
};

export const showInfo = (message) => {
  console.log(chalk.blue(`\nℹ️  ${message}\n`));
};

export const startSpinner = (text) => {
  return ora({
    text,
    color: 'cyan',
    spinner: 'bouncingBar'
  }).start();
};

export const explainAction = (isBeginner, explanation) => {
  if (isBeginner) {
    console.log(chalk.magenta(`💡 Explanation: ${explanation}\n`));
  }
};
