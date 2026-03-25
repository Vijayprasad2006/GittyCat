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
      showInfo('Pull cancelled.');
      return;
    }

    spinner = startSpinner('Pulling latest changes...');
    await pull();
    spinner.stop();

    showSuccess('Successfully pulled latest changes! 📥');

  } catch(err) {
    if (spinner) spinner.stop();

    if (err.message.includes('unrelated histories')) {
      if (isBeginner) {
        showInfo('It looks like your local project and the remote project have different starting points (unrelated histories).');
        showInfo('This usually happens when you create a new repository on GitHub with a README file, and also start a new project on your computer.');
        
        const { forceMerge } = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'forceMerge',
            message: 'Would you like to force the merge of these two histories and pull anyway?',
            default: true
          }
        ]);

        if (forceMerge) {
          spinner = startSpinner('Pulling with unrelated histories allowed...');
          try {
            await pull(undefined, undefined, {'--allow-unrelated-histories': null});
            spinner.stop();
            showSuccess('Successfully merged and pulled latest changes! 📥');
            return;
          } catch(retryErr) {
            spinner.stop();
            showError(`Still failed to pull: ${retryErr.message}`);
            return;
          }
        } else {
          showInfo('Pull cancelled.');
          return;
        }
      } else {
        showError(`Failed to pull: ${err.message}`);
        showInfo('Hint: Try pulling with the --allow-unrelated-histories flag.');
        return;
      }
    }

    showError(`Failed to pull: ${err.message}`);
  }
};
