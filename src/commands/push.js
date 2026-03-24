import inquirer from 'inquirer';
import { push, getRemotes, addRemote } from '../services/gitService.js';
import { showSuccess, showError, showInfo, showWarning, startSpinner, explainAction } from '../utils/ui.js';
import { getBeginnerMode } from '../utils/state.js';

export const handlePush = async () => {
  const isBeginner = getBeginnerMode();

  let spinner;
  try {
    const remotes = await getRemotes();
    
    if (remotes.length === 0) {
      showWarning('No remote repository found. You need to connect to GitHub (or another remote) first.');
      
      const { setupRemote } = await inquirer.prompt([{
        type: 'confirm',
        name: 'setupRemote',
        message: 'Would you like to add a remote URL now?',
        default: true
      }]);

      if (!setupRemote) {
        showInfo('Push cancelled. 🐾');
        return;
      }

      const { remoteUrl } = await inquirer.prompt([{
        type: 'input',
        name: 'remoteUrl',
        message: 'Enter the remote repository URL (e.g., https://github.com/user/repo.git):',
        validate: (url) => url.trim().length > 0 ? true : 'URL cannot be empty.'
      }]);

      await addRemote('origin', remoteUrl);
      showSuccess('Remote "origin" added successfully!');
    }

    const { confirmPush } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirmPush',
        message: 'Are you sure you want to push your local commits to the remote repository?',
        default: true
      }
    ]);

    if (!confirmPush) {
      showInfo('Push cancelled. 🐾');
      return;
    }

    explainAction(isBeginner, 'Pushing uploads your safely committed local changes to the remote server (like GitHub) so others can see them.');

    spinner = startSpinner('Pushing changes to remote...');
    await push();
    spinner.stop();

    showSuccess('Code pushed to remote repository successfully! 🚀');

  } catch(err) {
    if (spinner) spinner.stop();
    showError(`Failed to push: ${err.message}`);
  }
};
