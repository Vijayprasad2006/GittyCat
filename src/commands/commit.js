import inquirer from 'inquirer';
import { appendFile } from 'fs/promises';
import { existsSync } from 'fs';
import chalk from 'chalk';
import { getStatus, addAll, commit } from '../services/gitService.js';
import { showSuccess, showError, showInfo, startSpinner, explainAction } from '../utils/ui.js';
import { getBeginnerMode } from '../utils/state.js';

export const handleCommit = async () => {
  const isBeginner = getBeginnerMode();
  let spinner;
  let commitSpinner;
  
  spinner = startSpinner('Checking repository status...');
  try {
    const status = await getStatus();
    if (spinner) spinner.stop();

    const changedFiles = status.files.length;
    if (changedFiles === 0) {
      showInfo('There are no changes to commit. Your working tree is clean!');
      return;
    }

    showInfo(`Found ${changedFiles} changed file(s).`);

    if (!existsSync('.gitignore')) {
      showInfo('It looks like you don’t have a .gitignore file.');
      console.log(chalk.gray('A .gitignore file prevents sensitive data or large folders (like node_modules) from being saved to Git.\n'));
      
      const { createGitignore } = await inquirer.prompt([{
        type: 'confirm',
        name: 'createGitignore',
        message: chalk.magenta.bold('Would you like to create a .gitignore file now?'),
        default: true
      }]);

      if (createGitignore) {
        const { ignoreFiles } = await inquirer.prompt([{
          type: 'input',
          name: 'ignoreFiles',
          message: 'Enter files/folders to ignore, separated by commas (e.g., node_modules, .env, dist):',
          validate: (input) => input.trim().length > 0 ? true : 'Cannot be empty.'
        }]);

        try {
          const formattedIgnore = ignoreFiles.split(',').map(i => i.trim()).join('\n');
          await appendFile('.gitignore', `${formattedIgnore}\n`);
          showSuccess('Created .gitignore and added your ignored files! 🛡️');
        } catch (e) {
          showError(`Could not create .gitignore: ${e.message}`);
        }
      }
    } else {
      const { wantToIgnore } = await inquirer.prompt([{
        type: 'confirm',
        name: 'wantToIgnore',
        message: 'Would you like to add any more files to your .gitignore before saving?',
        default: false
      }]);

      if (wantToIgnore) {
        const { ignoreInput } = await inquirer.prompt([{
          type: 'input',
          name: 'ignoreInput',
          message: 'Enter files/folders to ignore, separated by commas:',
          validate: (input) => input.trim().length > 0 ? true : 'Cannot be empty.'
        }]);
        
        try {
          const formattedIgnore = ignoreInput.split(',').map(i => i.trim()).join('\n');
          await appendFile('.gitignore', `\n${formattedIgnore}\n`);
          showSuccess(`Added new items to .gitignore! They will no longer be tracked.`);
        } catch (e) {
          showError(`Could not update .gitignore: ${e.message}`);
        }
      }
    }

    const { message } = await inquirer.prompt([
      {
        type: 'input',
        name: 'message',
        message: 'Enter your commit message:',
        validate: (input) => input.trim().length > 0 ? true : 'Commit message cannot be empty.',
      }
    ]);

    explainAction(isBeginner, 'Committing saves a snapshot of your current changes locally.');

    commitSpinner = startSpinner('Saving your changes...');
    await addAll();
    await commit(message);
    if (commitSpinner) commitSpinner.stop();

    showSuccess(`Changes saved successfully with message: "${message}"`);
  } catch (err) {
    if (spinner) spinner.stop();
    if (commitSpinner) commitSpinner.stop();
    showError(`Failed to commit: ${err.message}`);
  }
};
