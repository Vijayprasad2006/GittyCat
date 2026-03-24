import inquirer from 'inquirer';
import { undoLastCommit } from '../services/gitService.js';
import { showSuccess, showError, showWarning, showInfo, explainAction } from '../utils/ui.js';
import { getBeginnerMode } from '../utils/state.js';

export const handleUndo = async () => {
  const isBeginner = getBeginnerMode();
  
  showWarning('Undo actions can be dangerous. Please read carefully!');
  explainAction(isBeginner, 'This section helps you fix mistakes. "Soft" keeps your files but removes the commit. "Hard" destroys changes entirely.');

  const { undoAction } = await inquirer.prompt([
    {
      type: 'list',
      name: 'undoAction',
      message: 'What would you like to undo?',
      choices: [
        { name: 'Undo last commit (Keep files - Soft Reset)', value: 'soft' },
        { name: 'Undo last commit (Destroy files - Hard Reset)', value: 'hard' },
        { name: 'Cancel / Go Back', value: 'back' }
      ]
    }
  ]);

  if (undoAction === 'back') return;

  try {
    if (undoAction === 'hard') {
      const { confirmHard } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirmHard',
          message: '⚠️  EXTREME WARNING: This will PERMANENTLY erase all changes in your last commit. Continue?',
          default: false
        }
      ]);
      
      if (!confirmHard) {
        showInfo('Hard reset safely cancelled. 🐾');
        return;
      }
      
      await undoLastCommit(true);
      showSuccess('Last commit completely erased (Hard Reset).');
    } else if (undoAction === 'soft') {
      const { confirmSoft } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirmSoft',
          message: 'This will undo your last commit but KEEP your file changes staged. Continue?',
          default: true
        }
      ]);
      
      if (!confirmSoft) {
        showInfo('Soft reset cancelled. 🐾');
        return;
      }

      await undoLastCommit(false);
      showSuccess('Last commit undone! Your file changes are still there (Soft Reset).');
    }
  } catch (err) {
    showError(`Undo failed: ${err.message}. Usually this means there are no commits to undo.`);
  }
};
