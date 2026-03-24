import inquirer from 'inquirer';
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
      showInfo('There are no changes to commit. Your working tree is clean! 🐾');
      return;
    }

    showInfo(`Found ${changedFiles} changed file(s).`);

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
