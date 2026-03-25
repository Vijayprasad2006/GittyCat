import { simpleGit } from 'simple-git';

const git = simpleGit();

export const checkIsRepo = async () => {
  return git.checkIsRepo();
};

export const initRepo = async () => {
  await git.init();
};

export const cloneRepo = async (repoUrl, folderName) => {
  if (folderName) {
    await git.clone(repoUrl, folderName);
  } else {
    await git.clone(repoUrl);
  }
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

export const pull = async (remote = 'origin', branch, options = {}) => {
  if (!branch) {
    const status = await git.status();
    branch = status.current;
  }
  await git.pull(remote, branch, options);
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
  try {
    if (hard) {
      await git.reset(['--hard', 'HEAD~1']);
    } else {
      await git.reset(['--soft', 'HEAD~1']);
    }
  } catch (err) {
    if (err.message.includes('HEAD~1') || err.message.includes('unknown revision')) {
      // This means there is only 1 commit in the entire repository history
      if (hard) {
        await git.raw(['update-ref', '-d', 'HEAD']);
        await git.raw(['rm', '-rf', '.']);
      } else {
        await git.raw(['update-ref', '-d', 'HEAD']);
      }
    } else {
      throw err; // Re-throw if it's a completely different error
    }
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

// Advanced Operations
export const stash = async () => git.stash();
export const stashList = async () => git.stashList();
export const stashPop = async () => git.stash(['pop']);
export const stashClear = async () => git.stash(['clear']);

export const rebase = async (branch) => git.rebase([branch]);
export const abortRebase = async () => git.rebase({'--abort': null});

export const cherryPick = async (commitHash) => git.raw(['cherry-pick', commitHash]);

export const addTag = async (name) => git.addTag(name);
export const getTags = async () => git.tags();
export const pushTags = async (remote = 'origin') => git.pushTags(remote);

export const clean = async () => git.clean('f', ['-d']);
export const hardReset = async () => git.reset('hard');
export const unstageAll = async () => git.reset(['HEAD']);

