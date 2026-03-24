import inquirer from 'inquirer';
import { pull, getRemotes } from '../services/gitService.js';
import { showSuccess, showError, showWarning, showInfo, startSpinner, explainAction } from '../utils/ui.js';
import { getBeginnerMode } from '../utils/state.js';

export const handlePull = async () => {
  const isBeginner = getBeginnerMode();

  let spinner;
  try {
    const remotes = await getRemotes();
    
    if (remotes.length === 0) {
      showWarning('No remote repository found. You cannot pull without a remote configured.');
      return;
    }

    explainAction(isBeginner, 'Pulling downloads the latest changes from the remote server and merges them into your local files.');

    const { confirmPull } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirmPull',
        message: 'Pull latest changes from remote?',
        default: true
      }
    ]);

    if (!confirmPull) {
      showInfo('Pull cancelled. 🐾');
      return;
    }

    spinner = startSpinner('Pulling latest changes...');
    await pull();
    spinner.stop();

    showSuccess('Successfully pulled latest changes! 📥');

  } catch(err) {
    if (spinner) spinner.stop();
    showError(`Failed to pull: ${err.message}`);
  }
};
