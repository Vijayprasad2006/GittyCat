import inquirer from 'inquirer';
import { showHeader, showSuccess, showError, showWarning, showInfo, explainAction } from './utils/ui.js';
import { getBeginnerMode, toggleBeginnerMode } from './utils/state.js';
import { checkIsRepo, initRepo } from './services/gitService.js';
import { handleCommit } from './commands/commit.js';
import { handlePush } from './commands/push.js';
import { handlePull } from './commands/pull.js';
import { handleBranch } from './commands/branch.js';
import { handleUndo } from './commands/undo.js';

const mainMenu = async () => {
  const isBeginner = getBeginnerMode();
  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'What would you like to do?',
      choices: [
        { name: 'Commit changes', value: 'commit' },
        { name: 'Push project', value: 'push' },
        { name: 'Pull changes', value: 'pull' },
        { name: 'Branch operations', value: 'branch' },
        { name: 'Undo / Recovery', value: 'undo' },
        { name: `Toggle Beginner Mode (Currently ${isBeginner ? 'ON' : 'OFF'})`, value: 'toggle_beginner' },
        { name: 'Exit', value: 'exit' },
      ],
    },
  ]);

  return action;
};

const run = async () => {
  showHeader();

  let isRepo = await checkIsRepo();

  if (!isRepo) {
    const { shouldInit } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'shouldInit',
        message: 'This folder is not a Git repository. Would you like to initialize it?',
        default: true,
      },
    ]);

    if (shouldInit) {
      await initRepo();
      showSuccess('Initialized empty Git repository!');
    } else {
      showInfo('Okay, exiting GittyCat. Run me inside a Git repository!');
      process.exit(0);
    }
  }

  let exit = false;
  while (!exit) {
    try {
      const action = await mainMenu();

      switch (action) {
        case 'commit':
          await handleCommit();
          break;
        case 'push':
          await handlePush();
          break;
        case 'pull':
          await handlePull();
          break;
        case 'branch':
          await handleBranch();
          break;
        case 'undo':
          await handleUndo();
          break;
        case 'toggle_beginner':
          const newState = toggleBeginnerMode();
          showSuccess(`Beginner Mode is now ${newState ? 'ON' : 'OFF'}!`);
          break;
        case 'exit':
          showInfo('Goodbye! Meow! 🐾');
          exit = true;
          break;
      }
    } catch (error) {
      showError(error.message || 'An unexpected error occurred.');
    }
    if (!exit) console.log(''); // Array spacing
  }
};

process.on('SIGINT', () => {
  showInfo('Caught interrupt signal. Exiting... Meow!');
  process.exit(0);
});

run();
