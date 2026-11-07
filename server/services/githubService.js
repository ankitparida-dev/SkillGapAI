const axios = require('axios');

const fetchGitHubSkills = async (username) => {
  if (!username) return null;

  try {
    // Set up headers with your token
    const headers = {
      'User-Agent': 'SkillGapAI',
      'Authorization': `token ${process.env.GITHUB_TOKEN}` // <-- ADD THIS
    };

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

module.exports = { fetchGitHubSkills };