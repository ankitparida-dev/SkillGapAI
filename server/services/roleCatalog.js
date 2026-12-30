const fs = require('fs');
const path = require('path');
const DynamicRole = require('../models/DynamicRole');

const ML_DATA_DIR = path.join(__dirname, '..', '..', 'ml_engine', 'data', 'processed');

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ',') {
      row.push(field);
      field = '';
    } else if (character === '\n' || character === '\r') {
      if (character === '\r' && text[index + 1] === '\n') index += 1;
      row.push(field);
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += character;
    }
  }

  if (quoted) throw new Error('The role catalog contains an unterminated CSV field.');
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length < 2) return [];

  const headers = rows[0].map((header, index) => (
    (index === 0 ? header.replace(/^\uFEFF/, '') : header).trim()
  ));
  return rows.slice(1).map((values) => Object.fromEntries(
    headers.map((header, index) => [header, values[index] || ''])
  ));
}

function categoryForRole(roleTitle) {
  const role = String(roleTitle || '').toLowerCase();
  if (role.includes('full-stack') || role.includes('full stack')) return 'Full Stack';
  if (role.includes('front') || role.includes('web') || role.includes('ui') || role.includes('designer')) {
    return 'Frontend & Design';
  }
  if (
    role.includes('back-end')
    || role.includes('backend')
    || role.includes('devops')
    || role.includes('cloud')
    || role.includes('sysadmin')
  ) {
    return 'Backend & Cloud';
  }
  if (role.includes('database') || role.includes('dba')) return 'Database';
  if (
    role.includes('data')
    || role.includes('machine learning')
    || /\bai\b/.test(role)
    || role.includes('scientist')
  ) {
    return 'Data & AI';
  }
  if (role.includes('mobile') || role.includes('ios') || role.includes('android')) return 'Mobile Development';
  if (role.includes('security') || role.includes('cyber')) return 'Security';
  if (role.includes('manager') || role.includes('product') || role.includes('executive') || role.includes('advocate')) {
    return 'Product & Management';
  }
  return 'Other Roles';
}

function readCsv(filePath) {
  return parseCsv(fs.readFileSync(filePath, 'utf8'));
}

function loadBaseRoleCatalog(
  rolesPath = path.join(ML_DATA_DIR, 'roles.csv'),
  roadmapsPath = path.join(ML_DATA_DIR, 'roadmaps.csv')
) {
  if (!fs.existsSync(rolesPath)) {
    throw new Error(`Base role catalog not found: ${rolesPath}`);
  }
  const roadmapRows = fs.existsSync(roadmapsPath) ? readCsv(roadmapsPath) : [];
  const roadmapsByRole = new Map();
  for (const step of roadmapRows) {
    const roleSteps = roadmapsByRole.get(step.role_id) || [];
    roleSteps.push(step);
    roadmapsByRole.set(step.role_id, roleSteps);
  }

  return readCsv(rolesPath).map((row) => {
    const skills = String(row.top_required_skills || '')
      .split(/[;,]/)
      .map((skill) => skill.trim())
      .filter(Boolean);
    const roadmap = (roadmapsByRole.get(row.role_id) || [])
      .sort((left, right) => Number(left.week_number) - Number(right.week_number))
      .map((step, index) => {
        const stepText = `${step.milestone_title || ''} ${step.learning_action || ''}`;
        const skill = skills.find((candidate) => {
          const escaped = candidate.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i').test(stepText);
        }) || skills[index] || '';
        return {
          week: Number(step.week_number) || index + 1,
          topic: step.milestone_title || `Learn ${skill || 'role fundamentals'}`,
          skill,
        };
      })
      .filter((step) => (
        DynamicRole.filterRoleSkills([step.skill]).length > 0
        && DynamicRole.filterRoleSkills([step.topic]).length > 0
      ));
    return {
      id: row.role_id,
      role_id: row.role_id,
      base_devtype: row.base_devtype,
      role: row.base_devtype,
      normalized_key: DynamicRole.normalizeRoleKey(row.base_devtype, row.experience_level),
      experience_level: row.experience_level || 'Not Specified',
      category: categoryForRole(row.base_devtype),
      top_required_skills: DynamicRole.filterRoleSkills(skills),
      skills: DynamicRole.filterRoleSkills(skills),
      roadmap,
      source: 'catalog',
      isDynamic: false,
      status: 'approved',
      description: `Explore the skills and learning path for ${row.base_devtype}.`,
      difficulty: row.experience_level || 'Intermediate',
      demand: 'High',
    };
  });
}

function formatDynamicRole(role) {
  const value = typeof role.toObject === 'function' ? role.toObject() : role;
  return {
    ...value,
    id: value.role_id,
    role: value.base_devtype,
    skills: value.top_required_skills,
    source: 'jd_ingested',
    isDynamic: true,
    description: `Added from a job description for ${value.base_devtype}.`,
    difficulty: value.experience_level || 'Not Specified',
    demand: 'New',
  };
}

module.exports = {
  categoryForRole,
  formatDynamicRole,
  loadBaseRoleCatalog,
  parseCsv,
};
