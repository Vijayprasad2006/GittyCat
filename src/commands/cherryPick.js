import inquirer from 'inquirer';
import { cherryPick } from '../services/gitService.js';
import { showSuccess, showError, startSpinner, explainAction } from '../utils/ui.js';
import { getBeginnerMode } from '../utils/state.js';

export const handleCherryPick = async () => {
  const isBeginner = getBeginnerMode();
  explainAction(isBeginner, 'Cherry-picking grabs a specific commit from another branch and applies it to your current branch.');

  const { commitHash } = await inquirer.prompt([{
    type: 'input',
    name: 'commitHash',
    message: 'Enter the commit hash you want to cherry-pick:',
    validate: input => input.trim() ? true : 'Commit hash cannot be empty.'
  }]);

  let spinner;
  try {
    spinner = startSpinner(`Cherry-picking ${commitHash}...`);
    await cherryPick(commitHash);
    spinner.stop();
    showSuccess(`Successfully cherry-picked commit ${commitHash}!`);
  } catch(err) {
    if (spinner) spinner.stop();
    showError(`Cherry-pick failed: ${err.message}`);
  }
};
