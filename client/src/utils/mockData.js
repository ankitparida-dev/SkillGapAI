// Mock data for the SkillGapAI dashboard (temporary — will be replaced by API calls)

export const recentAnalyses = [
  {
    id: 1,
    role: 'Frontend Developer',
    type: 'Resume Analysis',
    date: '2 days ago',
    status: 'In Progress',
  },
  {
    id: 2,
    role: 'Data Analyst',
    type: 'Resume Analysis',
    date: '4 days ago',
    status: 'Completed',
  },
  {
    id: 3,
    role: 'Product Manager',
    type: 'Resume Analysis',
    date: '1 week ago',
    status: 'Completed',
  },
];

export const popularRoles = [
  {
    id: 1,
    role: 'Frontend Developer',
    skills: 'React · JavaScript · UI/UX',
  },
  {
    id: 2,
    role: 'Data Analyst',
    skills: 'SQL · Python · Data Visualization',
  },
  {
    id: 3,
    role: 'Backend Developer',
    skills: 'Node.js · Express · Databases',
  },
  {
    id: 4,
    role: 'Product Manager',
    skills: 'Strategy · Communication · Leadership',
  },
];

export const infoFeatures = [
  {
    id: 1,
    icon: 'Target',
    title: 'Match with Job Role',
    description: 'See skills required for your target role',
  },
  {
    id: 2,
    icon: 'Share2',
    title: 'Identify Skill Gaps',
    description: "Find what's missing in your resume",
  },
  {
    id: 3,
    icon: 'BookOpen',
    title: 'Get Learning Roadmap',
    description: 'Step-by-step plan to build missing skills',
  },
  {
    id: 4,
    icon: 'GraduationCap',
    title: 'Explore Resources',
    description: 'Curated courses, projects and more',
  },
];
// -------------------- RESULTS PAGE DATA --------------------

export const mockResults = {
  atsScore: 78,
  matchScore: 65,
  summary:
    'Your resume shows strong frontend fundamentals but is missing key modern tooling skills that top companies expect in 2025.',
  skillsFound: [
    'HTML',
    'CSS',
    'JavaScript',
    'React',
    'Git',
    'REST APIs',
  ],
  skillGaps: [
    { skill: 'TypeScript', priority: 'High', weight: 90 },
    { skill: 'Next.js', priority: 'High', weight: 85 },
    { skill: 'Testing (Jest/Vitest)', priority: 'Medium', weight: 60 },
    { skill: 'CI/CD Pipelines', priority: 'Medium', weight: 55 },
    { skill: 'GraphQL', priority: 'Low', weight: 30 },
  ],
  roadmap: [
    {
      week: 1,
      title: 'TypeScript Fundamentals',
      resources: ['TS Handbook', 'Total TypeScript Beginner'],
    },
    {
      week: 2,
      title: 'Next.js App Router',
      resources: ['Next.js Learn', 'Vercel Docs'],
    },
    {
      week: 3,
      title: 'Testing with Vitest',
      resources: ['Vitest Docs', 'Testing Library'],
    },
    {
      week: 4,
      title: 'CI/CD with GitHub Actions',
      resources: ['GitHub Actions Docs'],
    },
  ],
};

// Helper: color mapping for priority
export const priorityColors = {
  High: { text: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-950/40', bar: '#ef4444' },
  Medium: { text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40', bar: '#f59e0b' },
  Low: { text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40', bar: '#10b981' },
};
// -------------------- ROLE EXPLORER DATA --------------------

export const allRoles = [
  {
    id: 'frontend-developer',
    role: 'Frontend Developer',
    category: 'Frontend',
    description:
      'Build responsive, accessible user interfaces with modern JavaScript frameworks.',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Next.js', 'Testing'],
    difficulty: 'Intermediate',
    demand: 'Very High',
  },
  {
    id: 'backend-developer',
    role: 'Backend Developer',
    category: 'Backend',
    description:
      'Design APIs, databases, and server-side logic that power applications at scale.',
    skills: ['Node.js', 'Express', 'PostgreSQL', 'Docker', 'REST APIs'],
    difficulty: 'Intermediate',
    demand: 'Very High',
  },
  {
    id: 'fullstack-developer',
    role: 'Full Stack Developer',
    category: 'Frontend',
    description:
      'Own both the frontend and backend — from database schema to pixel-perfect UI.',
    skills: ['React', 'Node.js', 'TypeScript', 'SQL', 'CI/CD'],
    difficulty: 'Advanced',
    demand: 'High',
  },
  {
    id: 'data-analyst',
    role: 'Data Analyst',
    category: 'Data',
    description:
      'Turn raw data into insights using SQL, Python, and visualization tools.',
    skills: ['SQL', 'Python', 'Pandas', 'Tableau', 'Statistics'],
    difficulty: 'Beginner',
    demand: 'High',
  },
  {
    id: 'data-scientist',
    role: 'Data Scientist',
    category: 'Data',
    description:
      'Build predictive models and extract insights using ML and statistical methods.',
    skills: ['Python', 'scikit-learn', 'TensorFlow', 'SQL', 'Statistics'],
    difficulty: 'Advanced',
    demand: 'High',
  },
  {
    id: 'product-manager',
    role: 'Product Manager',
    category: 'Product',
    description:
      'Define product strategy, prioritize features, and align teams around outcomes.',
    skills: ['Strategy', 'Analytics', 'Communication', 'Roadmapping', 'A/B Testing'],
    difficulty: 'Intermediate',
    demand: 'High',
  },
  {
    id: 'ux-designer',
    role: 'UX Designer',
    category: 'Product',
    description:
      'Design intuitive experiences through research, wireframes, and prototypes.',
    skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Accessibility'],
    difficulty: 'Intermediate',
    demand: 'Medium',
  },
  {
    id: 'devops-engineer',
    role: 'DevOps Engineer',
    category: 'Backend',
    description:
      'Automate deployments, manage cloud infrastructure, and keep systems reliable.',
    skills: ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'CI/CD'],
    difficulty: 'Advanced',
    demand: 'Very High',
  },
];

export const roleCategories = ['All', 'Frontend', 'Backend', 'Data', 'Product'];

// Difficulty color mapping
export const difficultyColors = {
  Beginner: {
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
  },
  Intermediate: {
    text: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
  },
  Advanced: {
    text: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/40',
  },
};
// -------------------- ROADMAP PAGE DATA --------------------

export const fullRoadmap = [
  {
    id: 'w1',
    week: 1,
    title: 'TypeScript Fundamentals',
    description:
      'Learn types, interfaces, generics, and how to migrate an existing JS codebase.',
    hours: 8,
    resources: [
      { name: 'TypeScript Handbook', type: 'Docs', url: '#' },
      { name: 'Total TypeScript — Beginner', type: 'Course', url: '#' },
      { name: 'TS Playground', type: 'Tool', url: '#' },
    ],
  },
  {
    id: 'w2',
    week: 2,
    title: 'Next.js App Router',
    description:
      'Build server components, routing, data fetching, and API routes.',
    hours: 10,
    resources: [
      { name: 'Next.js Learn', type: 'Course', url: '#' },
      { name: 'Vercel Docs', type: 'Docs', url: '#' },
      { name: 'Build a Blog Tutorial', type: 'Project', url: '#' },
    ],
  },
  {
    id: 'w3',
    week: 3,
    title: 'Testing with Vitest',
    description:
      'Write unit and integration tests. Learn mocking, coverage, and CI integration.',
    hours: 6,
    resources: [
      { name: 'Vitest Docs', type: 'Docs', url: '#' },
      { name: 'Testing Library Guide', type: 'Guide', url: '#' },
    ],
  },
  {
    id: 'w4',
    week: 4,
    title: 'CI/CD with GitHub Actions',
    description:
      'Automate tests, builds, and deployments on every push.',
    hours: 5,
    resources: [
      { name: 'GitHub Actions Docs', type: 'Docs', url: '#' },
      { name: 'Deploy to Vercel via Actions', type: 'Tutorial', url: '#' },
    ],
  },
];

export const resourceTypeColors = {
  Docs: {
    text: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
  },
  Course: {
    text: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-50 dark:bg-purple-950/40',
  },
  Tool: {
    text: 'text-slate-600 dark:text-slate-300',
    bg: 'bg-slate-100 dark:bg-slate-800',
  },
  Guide: {
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
  },
  Project: {
    text: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
  },
  Tutorial: {
    text: 'text-pink-600 dark:text-pink-400',
    bg: 'bg-pink-50 dark:bg-pink-950/40',
  },
};
// -------------------- SAVED PLANS DATA --------------------

export const initialSavedPlans = [
  {
    id: 'plan-1',
    key: 'frontend-developer-demo',
    role: 'Frontend Developer',
    savedAt: '2026-09-20T10:30:00.000Z',
    atsScore: 78,
    matchScore: 65,
    status: 'In Progress',
  },
  {
    id: 'plan-2',
    key: 'data-analyst-demo',
    role: 'Data Analyst',
    savedAt: '2026-09-18T14:15:00.000Z',
    atsScore: 82,
    matchScore: 74,
    status: 'Completed',
  },
  {
    id: 'plan-3',
    key: 'product-manager-demo',
    role: 'Product Manager',
    savedAt: '2026-09-14T09:00:00.000Z',
    atsScore: 71,
    matchScore: 58,
    status: 'Completed',
  },
];