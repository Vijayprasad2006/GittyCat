import chalk from 'chalk';
import ora from 'ora';
import figlet from 'figlet';
import gradient from 'gradient-string';
import boxen from 'boxen';

export const showHeader = () => {
  console.clear();
  const text = figlet.textSync('GittyCat', { font: 'Slant' });
  console.log(gradient.pastel.multiline(text));
  
  const desc = chalk.white.bold('Your advanced CLI Git assistant. ✨');
  console.log(boxen(desc, { 
    padding: 1, 
    margin: { top: 1, bottom: 1 }, 
    borderStyle: 'round', 
    borderColor: 'cyan' 
  }));
};

export const showSuccess = (message) => {
  console.log(boxen(chalk.green.bold(`✅ Success! ${message}`), {
    padding: 1,
    margin: { top: 1, bottom: 1 },
    borderStyle: 'round',
    borderColor: 'green',
    backgroundColor: '#0a2e0a'
  }));
};

export const showError = (message) => {
  console.log(boxen(chalk.red.bold(`❌ Error! ${message}`), {
    padding: 1,
    margin: { top: 1, bottom: 1 },
    borderStyle: 'bold',
    borderColor: 'red',
    backgroundColor: '#3a0808'
  }));
};

export const showWarning = (message) => {
  console.log(boxen(chalk.yellow.bold(`⚠️  WARNING: ${message}`), {
    padding: 1,
    margin: { top: 1, bottom: 1 },
    borderStyle: 'classic',
    borderColor: 'yellow',
    backgroundColor: '#332a00'
  }));
};

export const showInfo = (message) => {
  console.log(boxen(chalk.blue.bold(`ℹ️  ${message}`), {
    padding: 1,
    margin: { top: 1, bottom: 1 },
    borderStyle: 'round',
    borderColor: 'blue'
  }));
};

export const startSpinner = (text) => {
  return ora({
    text: chalk.cyan(text),
    color: 'cyan',
    spinner: 'dots12'
  }).start();
};

export const explainAction = (isBeginner, explanation) => {
  if (isBeginner) {
    console.log(boxen(chalk.magenta(`💡 Explanation:\n${explanation}`), {
      padding: 1,
      margin: { top: 0, bottom: 1 },
      borderStyle: 'double',
      borderColor: 'magenta'
    }));
  }
};
