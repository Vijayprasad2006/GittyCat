import inquirer from 'inquirer';
import { push, getRemotes, addRemote, updateRemote } from '../services/gitService.js';
import { showSuccess, showError, showInfo, showWarning, startSpinner, explainAction } from '../utils/ui.js';
import { getBeginnerMode } from '../utils/state.js';
import chalk from 'chalk';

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
    
    const errMsg = err.message.toLowerCase();
    if (errMsg.includes('403') || errMsg.includes('permission denied') || errMsg.includes('not found') || errMsg.includes('access')) {
      showError('Push failed because of a permission or URL issue:');
      console.log(chalk.gray(`\n${err.message}\n`));
      
      showInfo('It seems you don\'t have permission to write to this repository, or the URL is incorrect.');
      
      const { retryRemote } = await inquirer.prompt([{
        type: 'confirm',
        name: 'retryRemote',
        message: 'Would you like to change the remote URL and try pushing again?',
        default: true
      }]);

      if (retryRemote) {
        const { newUrl } = await inquirer.prompt([{
          type: 'input',
          name: 'newUrl',
          message: 'Enter the correct repository URL you want to push to:',
          validate: (url) => url.trim().length > 0 ? true : 'URL cannot be empty.'
        }]);
        
        try {
          await updateRemote('origin', newUrl);
          
          spinner = startSpinner('Pushing changes to new remote URL...');
          await push();
          spinner.stop();
          showSuccess('Code pushed to the new remote successfully! 🚀');
        } catch (retryErr) {
          if (spinner) spinner.stop();
          showError(`Retry failed: ${retryErr.message}`);
        }
      } else {
         showInfo('Push cancelled. 🐾');
      }
    } else {
      showError(`Failed to push: ${err.message}`);
    }
  }
};
