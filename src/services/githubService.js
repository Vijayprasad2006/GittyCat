export const createGitHubRepo = async (name, isPrivate, token) => {
  const response = await fetch('https://api.github.com/user/repos', {
    method: 'POST',
    headers: {
      'Authorization': `token ${token}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: name,
      private: isPrivate,
      auto_init: false // We already have a local repo to push
    })
  });

  const data = await response.json();

  if (!response.ok) {
    if (data.errors && data.errors.length > 0) {
      throw new Error(data.errors[0].message);
    }
    throw new Error(data.message || 'Failed to create GitHub repository');
  }

  return data;
};
