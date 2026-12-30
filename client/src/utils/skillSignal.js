const LOW_SIGNAL_SKILLS = [
  'chatgpt',
  'claude',
  'code',
  'copilot',
  'cursor',
  'eclipse',
  'emacs',
  'github copilot',
  'intellij idea',
  'jupyter',
  'jupyter notebook',
  'netbeans',
  'neovim',
  'notepad++',
  'pycharm',
  'sublime text',
  'visual studio',
  'visual studio code',
  'vs code',
  'vscode',
  'vim',
  'webstorm',
  'xcode',
];

export function containsLowSignalSkill(value) {
  const normalized = String(value || '').toLowerCase();
  return LOW_SIGNAL_SKILLS.some((skill) => (
    new RegExp(`(^|[^a-z0-9])${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`)
      .test(normalized)
  ));
}

function filterSkillList(skills) {
  return (skills || []).filter((skill) => !containsLowSignalSkill(skill));
}

function filterRoadmap(roadmap) {
  return (roadmap || []).filter((step) => (
    !containsLowSignalSkill(step.skill) && !containsLowSignalSkill(step.topic)
  ));
}

export function sanitizeAnalysis(analysis) {
  return {
    ...analysis,
    skillsFound: filterSkillList(analysis.skillsFound),
    githubVerified: filterSkillList(analysis.githubVerified),
    skillGaps: filterSkillList(analysis.skillGaps),
    jdMissingSkills: filterSkillList(analysis.jdMissingSkills),
    jdRequiredSkills: filterSkillList(analysis.jdRequiredSkills),
    roadmap: filterRoadmap(analysis.roadmap),
    topRecommendations: (analysis.topRecommendations || []).map((recommendation) => ({
      ...recommendation,
      role_gaps: filterSkillList(recommendation.role_gaps),
      roadmap: filterRoadmap(recommendation.roadmap),
    })),
  };
}
