import inquirer from 'inquirer';
import { addTag, getTags, pushTags } from '../services/gitService.js';
import { showSuccess, showError, showInfo, startSpinner, explainAction } from '../utils/ui.js';
import { getBeginnerMode } from '../utils/state.js';

export const handleTag = async () => {
  const isBeginner = getBeginnerMode();
  explainAction(isBeginner, 'Tags are generally used to mark release points (like v1.0.0) in the repository history.');

  const { tagAction } = await inquirer.prompt([{
    type: 'list',
    name: 'tagAction',
    message: 'What would you like to do with tags?',
    choices: [
      { name: 'View local tags', value: 'list' },
      { name: 'Create a new tag', value: 'create' },
      { name: 'Push tags to remote', value: 'push' },
      { name: 'Cancel', value: 'cancel' }
    ]
  }]);

  let spinner;
  try {
    switch (tagAction) {
      case 'list':
        const tags = await getTags();
        if (tags.all && tags.all.length > 0) {
          showInfo(`You have ${tags.all.length} tag(s):`);
          tags.all.forEach(t => console.log(`  ${t}`));
        } else {
          showInfo('There are no tags in this repository.');
        }
        break;
      case 'create':
        const { tagName } = await inquirer.prompt([{
          type: 'input',
          name: 'tagName',
          message: 'Enter the new tag name (e.g., v1.0.0):',
          validate: input => input.trim() ? true : 'Tag name cannot be empty.'
        }]);
        spinner = startSpinner(`Creating tag ${tagName}...`);
        await addTag(tagName);
        spinner.stop();
        showSuccess(`Tag ${tagName} created locally!`);
        break;
      case 'push':
        spinner = startSpinner('Pushing tags to remote...');
        await pushTags();
        spinner.stop();
        showSuccess('Tags pushed successfully!');
        break;
    }
  } catch(err) {
    if (spinner) spinner.stop();
    showError(`Tag operation failed: ${err.message}`);
  }
};
