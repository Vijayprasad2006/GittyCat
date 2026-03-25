import inquirer from 'inquirer';
import { cloneRepo } from '../services/gitService.js';
import { showSuccess, showError, showInfo, startSpinner, explainAction } from '../utils/ui.js';
import { getBeginnerMode } from '../utils/state.js';

export const handleClone = async () => {
  const isBeginner = getBeginnerMode();
  
  explainAction(isBeginner, 'Cloning downloads a complete copy of a remote repository (like from GitHub) to your computer.');

  const { repoUrl } = await inquirer.prompt([
    {
      type: 'input',
      name: 'repoUrl',
      message: 'Enter the URL of the repository you want to clone:',
      validate: (input) => {
        if (!input.trim()) return 'Repository URL cannot be empty.';
        return true;
      }
    }
  ]);

  let spinner;
  try {
    spinner = startSpinner(`Cloning ${repoUrl}...`);
    await cloneRepo(repoUrl);
    spinner.stop();
    showSuccess(`Successfully cloned ${repoUrl}!`);
  } catch(err) {
    if (spinner) spinner.stop();
    showError(`Failed to clone: ${err.message}`);
    throw err;
  }
};
