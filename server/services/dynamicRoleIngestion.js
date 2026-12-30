const crypto = require('crypto');
const fs = require('fs').promises;
const path = require('path');
const DynamicRole = require('../models/DynamicRole');
const { categoryForRole } = require('./roleCatalog');

const STAGING_COLUMNS = [
  'role_id',
  'base_devtype',
  'experience_level',
  'respondent_sample_size',
  'top_required_skills',
  'category',
  'source',
  'status',
  'roadmap',
];

const toCsvValue = (value) => {
  const rawText = String(value ?? '');
  const text = /^[=+\-@\t\r]/.test(rawText) ? `'${rawText}` : rawText;
  return `"${text.replace(/"/g, '""')}"`;
};

async function createDynamicRoleFromJd({
  roleTitle,
  experienceLevel,
  skills,
  baseRoles = [],
  DynamicRoleModel = DynamicRole,
}) {
  const title = String(roleTitle || '').trim().replace(/\s+/g, ' ');
  if (!title) return null;

  const level = String(experienceLevel || 'Not Specified').trim() || 'Not Specified';
  const normalizedKey = DynamicRoleModel.normalizeRoleKey(title, level);
  if (baseRoles.some((role) => role.normalized_key === normalizedKey)) {
    return null;
  }

  const existing = await DynamicRoleModel.findOne({ normalized_key: normalizedKey });
  if (existing) return null;

  const cleanSkills = DynamicRoleModel.filterRoleSkills(skills);
  try {
    return await DynamicRoleModel.create({
      role_id: `JD_${crypto.randomUUID()}`,
      base_devtype: title,
      normalized_key: normalizedKey,
      experience_level: level,
      category: categoryForRole(title),
      top_required_skills: cleanSkills,
      roadmap: DynamicRoleModel.buildDefaultRoadmap(title, cleanSkills),
      source: 'jd_ingested',
      status: 'pending',
    });
  } catch (error) {
    if (
      error.code === 11000
      && (error.keyPattern?.normalized_key || error.keyValue?.normalized_key)
    ) return null;
    throw error;
  }
}

async function appendRoleToStagingCsv(role, filePath = path.join(
  __dirname,
  '..',
  '..',
  'ml_engine',
  'data',
  'jd_staging_roles.csv'
)) {
  const values = {
    role_id: role.role_id,
    base_devtype: role.base_devtype,
    experience_level: role.experience_level,
    respondent_sample_size: 0,
    top_required_skills: (role.top_required_skills || []).join('; '),
    category: role.category,
    source: role.source || 'jd_ingested',
    status: role.status,
    roadmap: JSON.stringify(role.roadmap || []),
  };
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  let hasHeader = false;
  try {
    hasHeader = (await fs.stat(filePath)).size > 0;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const lines = [];
  if (!hasHeader) lines.push(STAGING_COLUMNS.map(toCsvValue).join(','));
  lines.push(STAGING_COLUMNS.map((column) => toCsvValue(values[column])).join(','));
  await fs.appendFile(filePath, `${lines.join('\n')}\n`, 'utf8');
}

module.exports = {
  appendRoleToStagingCsv,
  createDynamicRoleFromJd,
  STAGING_COLUMNS,
};
