import inquirer from 'inquirer';
import { stash, stashList, stashPop, stashClear } from '../services/gitService.js';
import { showSuccess, showError, showInfo, startSpinner, explainAction } from '../utils/ui.js';
import { getBeginnerMode } from '../utils/state.js';

export const handleStash = async () => {
  const isBeginner = getBeginnerMode();
  explainAction(isBeginner, 'Stashing takes your modified, uncommitted files and saves them away for later, giving you a clean working directory.');

  const { stashAction } = await inquirer.prompt([{
    type: 'list',
    name: 'stashAction',
    message: 'What would you like to do with stashes?',
    choices: [
      { name: 'Save current changes to a new stash', value: 'save' },
      { name: 'View existing stashes', value: 'list' },
      { name: 'Apply and remove the most recent stash (pop)', value: 'pop' },
      { name: 'Clear all stashes', value: 'clear' },
      { name: 'Cancel', value: 'cancel' }
    ]
  }]);

  let spinner;
  try {
    switch (stashAction) {
      case 'save':
        spinner = startSpinner('Saving stash...');
        await stash();
        spinner.stop();
        showSuccess('Changes stashed successfully!');
        break;
      case 'list':
        const stashes = await stashList();
        if (stashes.all && stashes.all.length > 0) {
          showInfo(`You have ${stashes.all.length} stash(es):`);
          stashes.all.forEach((s, idx) => console.log(`  ${idx}: ${s.message}`));
        } else {
          showInfo('You have no saved stashes.');
        }
        break;
      case 'pop':
        spinner = startSpinner('Popping stash...');
        await stashPop();
        spinner.stop();
        showSuccess('Stash applied and removed successfully!');
        break;
      case 'clear':
        const { confirmClear } = await inquirer.prompt([{
          type: 'confirm',
          name: 'confirmClear',
          message: 'Are you sure you want to delete ALL stashed changes permanently?',
          default: false
        }]);
        if (confirmClear) {
          spinner = startSpinner('Clearing stashes...');
          await stashClear();
          spinner.stop();
          showSuccess('All stashes cleared!');
        } else {
          showInfo('Cancelled clearing stashes.');
        }
        break;
    }
  } catch(err) {
    if (spinner) spinner.stop();
    showError(`Stash operation failed: ${err.message}`);
  }
};
