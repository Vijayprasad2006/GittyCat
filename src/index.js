import inquirer from 'inquirer';
import chalk from 'chalk';
import { showHeader, showSuccess, showError, showWarning, showInfo, explainAction } from './utils/ui.js';
import { getBeginnerMode, toggleBeginnerMode } from './utils/state.js';
import { checkIsRepo, initRepo } from './services/gitService.js';
import { handleCommit } from './commands/commit.js';
import { handlePush } from './commands/push.js';
import { handlePull } from './commands/pull.js';
import { handleBranch } from './commands/branch.js';
import { handleUndo } from './commands/undo.js';
import { handleClone } from './commands/clone.js';
import { handleStash } from './commands/stash.js';
import { handleRebase } from './commands/rebase.js';
import { handleCherryPick } from './commands/cherryPick.js';
import { handleTag } from './commands/tag.js';
import { handleAdvancedReset } from './commands/reset.js';

const handleAdvanced = async () => {
  const { advancedAction } = await inquirer.prompt([{
    type: 'list',
    name: 'advancedAction',
    message: chalk.magenta.bold('Advanced Operations:'),
    prefix: '🚀',
    choices: [
      { name: `📦 ${chalk.cyan('Stash Operations')}`, value: 'stash' },
      { name: `🔄 ${chalk.cyan('Rebase')}`, value: 'rebase' },
      { name: `🍒 ${chalk.cyan('Cherry-pick')}`, value: 'cherryPick' },
      { name: `🏷️  ${chalk.cyan('Tags')}`, value: 'tag' },
      { name: `🧹 ${chalk.red('Advanced Reset / Clean')}`, value: 'reset' },
      { name: `🔙 ${chalk.gray('Back to main menu')}`, value: 'back' }
    ]
  }]);

  switch(advancedAction) {
    case 'stash': await handleStash(); break;
    case 'rebase': await handleRebase(); break;
    case 'cherryPick': await handleCherryPick(); break;
    case 'tag': await handleTag(); break;
    case 'reset': await handleAdvancedReset(); break;
    case 'back': return;
  }
};

const mainMenu = async () => {
  const isBeginner = getBeginnerMode();
  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: chalk.magenta.bold('What would you like to do?'),
      prefix: '✨',
      choices: [
        { name: `💾 ${chalk.green('Commit changes')}`, value: 'commit' },
        { name: `📤 ${chalk.blue('Push project')}`, value: 'push' },
        { name: `📥 ${chalk.cyan('Pull changes')}`, value: 'pull' },
        { name: `🌿 ${chalk.yellow('Branch operations')}`, value: 'branch' },
        { name: `🛠️  ${chalk.magenta('Advanced Operations')}`, value: 'advanced' },
        { name: `↩️  ${chalk.red('Undo / Recovery')}`, value: 'undo' },
        { name: `🎓 ${chalk.cyan('Toggle Beginner Mode')} ${chalk.gray(`(Currently ${isBeginner ? 'ON' : 'OFF'})`)}`, value: 'toggle_beginner' },
        { name: `🚪 ${chalk.gray('Exit')}`, value: 'exit' },
      ],
    },
  ]);

  return action;
};

const run = async () => {
  showHeader();

  let isRepo = await checkIsRepo();

  if (!isRepo) {
    const { setupAction } = await inquirer.prompt([
      {
        type: 'list',
        name: 'setupAction',
        message: chalk.magenta.bold('This folder is not a Git repository. What would you like to do?'),
        prefix: '📁',
        choices: [
          { name: `✨ ${chalk.green('Initialize a new empty repository here')}`, value: 'init' },
          { name: `🌍 ${chalk.blue('Clone an existing repository')}`, value: 'clone' },
          { name: `🚪 ${chalk.gray('Exit')}`, value: 'exit' },
        ],
      },
    ]);

    if (setupAction === 'init') {
      await initRepo();
      showSuccess('Initialized empty Git repository!');
      isRepo = true;
    } else if (setupAction === 'clone') {
      try {
        await handleClone();
        showInfo('Exiting GittyCat so you can cd into your new cloned repository!');
        process.exit(0);
      } catch (err) {
        showInfo('Exiting GittyCat.');
        process.exit(1);
      }
    } else {
      showInfo('Okay, exiting GittyCat. Run me inside a Git repository!');
      process.exit(0);
    }
  }

  let exit = false;
  while (!exit && isRepo) {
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
        case 'advanced':
          await handleAdvanced();
          break;
        case 'undo':
          await handleUndo();
          break;
        case 'toggle_beginner':
          const newState = toggleBeginnerMode();
          showSuccess(`Beginner Mode is now ${newState ? 'ON' : 'OFF'}!`);
          break;
        case 'exit':
          showInfo('Goodbye! 👋');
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
  showInfo('Caught interrupt signal. Exiting... 👋');
  process.exit(0);
});

run();
