import { simpleGit } from 'simple-git';

const git = simpleGit();

export const checkIsRepo = async () => {
  return git.checkIsRepo();
};

export const initRepo = async () => {
  await git.init();
};

export const getStatus = async () => {
  return git.status();
};

export const addAll = async (files = ['.']) => {
  await git.add(files);
};

export const commit = async (message) => {
  await git.commit(message);
};

export const push = async (remote = 'origin', branch) => {
  if (!branch) {
    const status = await git.status();
    branch = status.current;
  }
  await git.push(remote, branch, ['-u']);
};

export const pull = async (remote = 'origin', branch) => {
  if (!branch) {
    const status = await git.status();
    branch = status.current;
  }
  await git.pull(remote, branch);
};

export const getBranches = async () => {
  return git.branchLocal();
};

export const createBranch = async (name) => {
  return git.checkoutLocalBranch(name);
};

export const switchBranch = async (name) => {
  return git.checkout(name);
};

export const deleteBranch = async (name) => {
  return git.deleteLocalBranch(name);
};

export const mergeBranch = async (name) => {
  return git.merge([name]);
};

export const undoLastCommit = async (hard = false) => {
  if (hard) {
    await git.reset(['--hard', 'HEAD~1']);
  } else {
    // Soft reset keeps files staged
    await git.reset(['--soft', 'HEAD~1']);
  }
};

export const getLog = async (maxCount = 5) => {
  try {
    const log = await git.log({ maxCount });
    return log;
  } catch (e) {
    return { all: [] };
  }
};

export const getRemotes = async () => {
  return git.getRemotes(true);
};

export const addRemote = async (name, url) => {
  return git.addRemote(name, url);
};

export const updateRemote = async (name, url) => {
  try { await git.removeRemote(name); } catch(e) {}
  return git.addRemote(name, url);
};
