const axios = require('axios');

const normalizeGitHubUsername = (value) => {
  const input = value.trim();
  let username = input;

  if (input.includes('/') || /^https?:\/\//i.test(input)) {
    let profileUrl;
    try {
      profileUrl = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
    } catch {
      throw new Error('Enter a valid GitHub username or profile URL.');
    }

    if (!['github.com', 'www.github.com'].includes(profileUrl.hostname)) {
      throw new Error('Enter a GitHub profile URL, such as https://github.com/username.');
    }

    const path = profileUrl.pathname.split('/').filter(Boolean);
    if (path.length !== 1) {
      throw new Error('Enter a GitHub profile URL, such as https://github.com/username.');
    }
    username = path[0];
  }

  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(username)) {
    throw new Error('Enter a valid GitHub username or profile URL.');
  }

  return username;
};

const fetchGitHubSkills = async (username) => {
  if (!username) return null;

  try {
    const headers = {
      'User-Agent': 'SkillGapAI'
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    // 1. Fetch User Profile
    const userRes = await axios.get(`https://api.github.com/users/${username}`, { headers });

    // 2. Fetch Repositories
    const repoRes = await axios.get(`https://api.github.com/users/${username}/repos?per_page=100`, { headers });

    const repos = repoRes.data;
    const languages = new Set();
    let totalStars = 0;
    
    // Find top 3 repos by stars
    const topRepos = repos
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 3)
      .map(r => ({ name: r.name, stars: r.stargazers_count, url: r.html_url }));

    repos.forEach(repo => {
      if (repo.language) languages.add(repo.language.toLowerCase());
      totalStars += repo.stargazers_count;
    });

    return {
      verifiedSkills: Array.from(languages),
      stats: {
        publicRepos: userRes.data.public_repos,
        followers: userRes.data.followers,
        totalStars: totalStars,
        topRepos: topRepos,
        avatarUrl: userRes.data.avatar_url
      }
    };

  } catch (error) {
    console.error(`⚠️ GitHub API Error:`, error.message);
    return null; 
  }
};

module.exports = { fetchGitHubSkills, normalizeGitHubUsername };