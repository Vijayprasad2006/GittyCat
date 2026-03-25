import Conf from 'conf';

const config = new Conf({ projectName: 'gittycat' });

export const getBeginnerMode = () => {
  return config.get('beginnerMode', false);
};

export const setBeginnerMode = (value) => {
  config.set('beginnerMode', value);
};

export const toggleBeginnerMode = () => {
  const current = getBeginnerMode();
  setBeginnerMode(!current);
  return !current;
};

export const getGitHubToken = () => {
  return config.get('githubToken', null);
};

export const setGitHubToken = (token) => {
  config.set('githubToken', token);
};
