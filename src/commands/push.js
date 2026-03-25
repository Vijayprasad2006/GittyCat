import inquirer from 'inquirer';
import path from 'path';
import { push, getRemotes, addRemote, updateRemote } from '../services/gitService.js';
import { createGitHubRepo } from '../services/githubService.js';
import { showSuccess, showError, showInfo, showWarning, startSpinner, explainAction } from '../utils/ui.js';
import { getBeginnerMode, getGitHubToken, setGitHubToken } from '../utils/state.js';
import chalk from 'chalk';

export const handlePush = async () => {
  const isBeginner = getBeginnerMode();

  let spinner;
  try {
    const remotes = await getRemotes();
    
    if (remotes.length === 0) {
      showWarning('No remote repository found. You need to connect to GitHub (or another remote) first.');
      
      const { remoteAction } = await inquirer.prompt([{
        type: 'list',
        name: 'remoteAction',
        message: chalk.magenta.bold('No remote repository found. What would you like to do?'),
        prefix: '🌐',
        choices: [
          { name: `✨ ${chalk.green('Create a new repository on GitHub (Automated)')}`, value: 'create_github' },
          { name: `🔗 ${chalk.blue('Add an existing remote URL manually')}`, value: 'add_manual' },
          { name: `🚪 ${chalk.gray('Cancel and exit')}`, value: 'cancel' }
        ]
      }]);

      if (remoteAction === 'cancel') {
        showInfo('Push cancelled.');
        return;
      }

      if (remoteAction === 'create_github') {
        let token = getGitHubToken();
        if (!token) {
          showInfo('To create a repository automatically, GittyCat needs a one-time GitHub Personal Access Token.');
          console.log(chalk.gray('1. Go to https://github.com/settings/tokens/new'));
          console.log(chalk.gray('2. Generate a classic token with "repo" scope.'));
          console.log(chalk.gray('3. Paste it below.\n'));
          
          const { newToken } = await inquirer.prompt([{
            type: 'password',
            name: 'newToken',
            message: 'Enter your GitHub Personal Access Token:',
            validate: (val) => val.trim().length > 0 ? true : 'Token cannot be empty.'
          }]);
          token = newToken.trim();
          setGitHubToken(token);
        }

        const defaultName = path.basename(process.cwd());
        const { repoName, isPrivate } = await inquirer.prompt([
          {
            type: 'input',
            name: 'repoName',
            message: 'Repository name:',
            default: defaultName,
            validate: (val) => val.trim().length > 0 ? true : 'Name cannot be empty.'
          },
          {
            type: 'confirm',
            name: 'isPrivate',
            message: 'Should this repository be Private?',
            default: true
          }
        ]);

        const createSpinner = startSpinner('Creating GitHub repository...');
        try {
          const repoData = await createGitHubRepo(repoName, isPrivate, token);
          createSpinner.stop();
          showSuccess(`GitHub repository created at ${repoData.html_url}`);
          await addRemote('origin', repoData.clone_url);
        } catch (err) {
          createSpinner.stop();
          showError(`Could not create GitHub repository: ${err.message}`);
          if (err.message.toLowerCase().includes('bad credentials')) {
             setGitHubToken(null);
             showInfo('Your token was invalid. Please try again.');
          }
          return;
        }
      } else if (remoteAction === 'add_manual') {
        const { remoteUrl } = await inquirer.prompt([{
          type: 'input',
          name: 'remoteUrl',
          message: 'Enter the remote repository URL (e.g., https://github.com/user/repo.git):',
          validate: (url) => url.trim().length > 0 ? true : 'URL cannot be empty.'
        }]);

        await addRemote('origin', remoteUrl);
        showSuccess('Remote "origin" added successfully!');
      }
    }

    if (remotes.length > 0) {
      const origin = remotes.find(r => r.name === 'origin') || remotes[0];
      const currentUrl = origin.refs.push || origin.refs.fetch;

      const { changeRemote } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'changeRemote',
          message: `Current remote is ${chalk.cyan(currentUrl)}.\nDo you want to change it before pushing?`,
          default: false
        }
      ]);

      if (changeRemote) {
        const { newUrl } = await inquirer.prompt([{
          type: 'input',
          name: 'newUrl',
          message: 'Enter the new remote repository URL (e.g., https://github.com/user/repo.git):',
          validate: (url) => url.trim().length > 0 ? true : 'URL cannot be empty.'
        }]);
        
        try {
          await updateRemote(origin.name, newUrl);
          showSuccess(`Remote "${origin.name}" updated successfully!`);
        } catch (err) {
          showError(`Failed to update remote: ${err.message}`);
          return;
        }
      }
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
      showInfo('Push cancelled.');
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
         showInfo('Push cancelled.');
      }
    } else if (errMsg.includes('large files') || errMsg.includes('gh001') || errMsg.includes("exceeds github's file size limit")) {
      showError('Push failed because you committed a file larger than 100MB!');
      console.log(chalk.gray(`\n${err.message}\n`));
      
      showInfo('💡 How to fix this:');
      showInfo('1. Go to "Undo / Recovery" and choose "Undo last commit (Soft Reset)".');
      showInfo('2. Add the giant file or its folder (like "venv/") to your .gitignore file.');
      showInfo('3. Go back and Commit your changes again, then Push!');
    } else if (errMsg.includes('src refspec') && errMsg.includes('does not match any')) {
      showError('GitHub rejected the push because you have no commits saved!');
      showInfo('💡 Before you can upload your code, you must save it first. Go to the menu and select "Commit changes"!');
    } else {
      showError(`Failed to push: ${err.message}`);
    }
  }
};
