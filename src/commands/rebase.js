import inquirer from 'inquirer';
import { rebase, abortRebase, getBranches } from '../services/gitService.js';
import { showSuccess, showError, showInfo, showWarning, startSpinner, explainAction } from '../utils/ui.js';
import { getBeginnerMode } from '../utils/state.js';

export const handleRebase = async () => {
  const isBeginner = getBeginnerMode();
  explainAction(isBeginner, 'Rebasing moves your current branch to begin at the tip of another branch, making history linear.');

  const branches = await getBranches();
  const allBranches = branches.all.filter(b => b !== branches.current);

  if (allBranches.length === 0) {
    showWarning('There are no other branches to rebase onto.');
    return;
  }

  const { rebaseAction } = await inquirer.prompt([{
    type: 'list',
    name: 'rebaseAction',
    message: 'What would you like to do?',
    choices: [
      { name: 'Rebase current branch onto another branch', value: 'start' },
      { name: 'Abort an in-progress rebase', value: 'abort' },
      { name: 'Cancel', value: 'cancel' }
    ]
  }]);

  let spinner;
  try {
    if (rebaseAction === 'start') {
      const { branch } = await inquirer.prompt([{
        type: 'list',
        name: 'branch',
        message: 'Select the branch to rebase onto (e.g., main or master):',
        choices: allBranches
      }]);

      spinner = startSpinner(`Rebasing onto ${branch}...`);
      await rebase(branch);
      spinner.stop();
      showSuccess('Successfully rebased!');
    } else if (rebaseAction === 'abort') {
      spinner = startSpinner('Aborting rebase...');
      await abortRebase();
      spinner.stop();
      showSuccess('Rebase aborted successfully!');
    }
  } catch(err) {
    if (spinner) spinner.stop();
    showError(`Rebase failed. You may have merge conflicts to resolve manually! (${err.message})`);
  }
};
