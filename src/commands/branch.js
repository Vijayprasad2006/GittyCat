import inquirer from 'inquirer';
import { getBranches, createBranch, switchBranch, deleteBranch, mergeBranch } from '../services/gitService.js';
import { showSuccess, showError, showInfo, startSpinner, explainAction } from '../utils/ui.js';
import { getBeginnerMode } from '../utils/state.js';

export const handleBranch = async () => {
  const isBeginner = getBeginnerMode();
  
  const { branchAction } = await inquirer.prompt([
    {
      type: 'list',
      name: 'branchAction',
      message: 'Branch Operations:',
      choices: [
        { name: 'View & Switch branches', value: 'switch' },
        { name: 'Create new branch', value: 'create' },
        { name: 'Merge a branch into current', value: 'merge' },
        { name: 'Delete a branch', value: 'delete' },
        { name: 'Go Back', value: 'back' }
      ]
    }
  ]);

  if (branchAction === 'back') return;

  try {
    const branchesPrompt = await getBranches();
    const branchChoices = branchesPrompt.all.map(b => {
      const isCurrent = b === branchesPrompt.current;
      return {
        name: isCurrent ? `* ${b} (current)` : `  ${b}`,
        value: b,
        disabled: isCurrent ? 'current' : false
      };
    });

    switch (branchAction) {
      case 'create':
        explainAction(isBeginner, 'Creating a branch lets you work on a new feature safely without affecting the main code.');
        const { newBranchName } = await inquirer.prompt([
          {
            type: 'input',
            name: 'newBranchName',
            message: 'Enter the new branch name:',
            validate: (input) => input.trim().length > 0 ? true : 'Branch name cannot be empty.'
          }
        ]);
        const spinnerCreate = startSpinner(`Creating and switching to branch ${newBranchName}...`);
        await createBranch(newBranchName);
        spinnerCreate.stop();
        showSuccess(`Switched to new branch "${newBranchName}"! 🌿`);
        break;

      case 'switch':
        if (branchesPrompt.all.length <= 1) {
          showInfo('There are no other branches to switch to.');
          break;
        }
        explainAction(isBeginner, 'Switching branches changes your working files to match the selected branch.');
        const { targetSwitch } = await inquirer.prompt([
          {
            type: 'list',
            name: 'targetSwitch',
            message: 'Select a branch to switch to:',
            choices: branchChoices
          }
        ]);
        const spinnerSwitch = startSpinner(`Switching to branch ${targetSwitch}...`);
        await switchBranch(targetSwitch);
        spinnerSwitch.stop();
        showSuccess(`Switched to branch "${targetSwitch}"! 🌿`);
        break;

      case 'merge':
        if (branchesPrompt.all.length <= 1) {
          showInfo('There are no other branches to merge.');
          break;
        }
        explainAction(isBeginner, 'Merging combines the changes from another branch into your current branch.');
        const { targetMerge } = await inquirer.prompt([
          {
            type: 'list',
            name: 'targetMerge',
            message: `Select a branch to merge into ${branchesPrompt.current}:`,
            choices: branchChoices
          }
        ]);
        const spinnerMerge = startSpinner(`Merging branch ${targetMerge}...`);
        await mergeBranch(targetMerge);
        spinnerMerge.stop();
        showSuccess(`Successfully merged "${targetMerge}" into "${branchesPrompt.current}"! 🔀`);
        break;

      case 'delete':
        if (branchesPrompt.all.length <= 1) {
          showInfo('There are no other branches to delete.');
          break;
        }
        explainAction(isBeginner, 'Deleting a branch permanently removes it.');
        const { targetDelete } = await inquirer.prompt([
          {
            type: 'list',
            name: 'targetDelete',
            message: 'Select a branch to delete:',
            choices: branchChoices
          }
        ]);
        const { confirmDelete } = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'confirmDelete',
            message: `⚠️ Are you sure you want to delete the branch "${targetDelete}"?`,
            default: false
          }
        ]);
        if (confirmDelete) {
          const spinnerDelete = startSpinner(`Deleting branch ${targetDelete}...`);
          await deleteBranch(targetDelete);
          spinnerDelete.stop();
          showSuccess(`Branch "${targetDelete}" deleted! 🗑️`);
        } else {
          showInfo('Branch deletion cancelled. 🐾');
        }
        break;
    }
  } catch(err) {
    showError(`Branch operation failed: ${err.message}`);
  }
};
