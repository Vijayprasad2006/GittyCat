import inquirer from 'inquirer';
import { clean, hardReset, unstageAll } from '../services/gitService.js';
import { showSuccess, showError, showInfo, startSpinner, explainAction } from '../utils/ui.js';
import { getBeginnerMode } from '../utils/state.js';

export const handleAdvancedReset = async () => {
  const isBeginner = getBeginnerMode();
  explainAction(isBeginner, 'Advanced Reset lets you forcefully discard local changes or unstage files. Be careful, some actions cannot be undone!');

  const { resetAction } = await inquirer.prompt([{
    type: 'list',
    name: 'resetAction',
    message: 'What advanced reset action would you like to perform?',
    choices: [
      { name: 'Unstage all files (Keep local changes)', value: 'unstage' },
      { name: 'Hard Reset (Permanently DISCARD all uncommitted changes)', value: 'hard' },
      { name: 'Deep Clean (Permanently DELETE untracked files and folders)', value: 'clean' },
      { name: 'Cancel', value: 'cancel' }
    ]
  }]);

  let spinner;
  try {
    if (resetAction === 'unstage') {
      spinner = startSpinner('Unstaging all files...');
      await unstageAll();
      spinner.stop();
      showSuccess('All files unstaged successfully!');
    } else if (resetAction === 'hard') {
      const { confirm } = await inquirer.prompt([{
        type: 'confirm',
        name: 'confirm',
        message: 'WARNING: This will permanently discard all your local changes! Are you absolutely sure?',
        default: false
      }]);
      if (confirm) {
        spinner = startSpinner('Performing hard reset...');
        await hardReset();
        spinner.stop();
        showSuccess('Hard reset complete. Working directory is fully clean.');
      } else {
        showInfo('Hard reset cancelled.');
      }
    } else if (resetAction === 'clean') {
      const { confirm } = await inquirer.prompt([{
        type: 'confirm',
        name: 'confirm',
        message: 'WARNING: This will permanently delete all untracked files and folders! Are you absolutely sure?',
        default: false
      }]);
      if (confirm) {
        spinner = startSpinner('Cleaning working directory...');
        await clean();
        spinner.stop();
        showSuccess('Working tree deeply cleaned!');
      } else {
        showInfo('Deep clean cancelled.');
      }
    }
  } catch(err) {
    if (spinner) spinner.stop();
    showError(`Reset operation failed: ${err.message}`);
  }
};
