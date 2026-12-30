const mongoose = require('mongoose');

const LOW_SIGNAL_SKILLS = new Set([
  'chatgpt',
  'microsoft teams',
  'visual studio code',
  'zoom',
]);

const normalizeSkill = (skill) => String(skill || '').trim().replace(/\s+/g, ' ');

const filterRoleSkills = (skills) => [...new Set(
  (Array.isArray(skills) ? skills : [])
    .map(normalizeSkill)
    .filter((skill) => (
      skill
      && ![...LOW_SIGNAL_SKILLS].some((noise) => (
        new RegExp(`(^|[^a-z0-9])${noise.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`, 'i')
          .test(skill)
      ))
    ))
)];

const normalizeRoleKey = (title, level) => {
  const normalizedTitle = String(title || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const normalizedLevel = String(level || 'Not Specified')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  if (!normalizedTitle) {
    throw new TypeError('Role title is required to normalize a role key.');
  }
  return `${normalizedTitle}::${normalizedLevel || 'not specified'}`;
};

const buildDefaultRoadmap = (roleTitle, skills) => {
  const role = normalizeSkill(roleTitle) || 'this role';
  const selectedSkills = filterRoleSkills(skills).slice(0, 8);
  return Array.from({ length: 4 }, (_, index) => {
    const skill = selectedSkills.length ? selectedSkills[index % selectedSkills.length] : '';
    const topic = index === 3
      ? `Build a ${role} project${skill ? ` using ${skill}` : ''}`
      : skill
        ? `Learn ${skill} for ${role}`
        : `Build foundations for ${role}`;
    return { week: index + 1, topic, skill };
  });
};

const roadmapStepSchema = new mongoose.Schema({
  week: { type: Number, required: true, min: 1, max: 4 },
  topic: { type: String, required: true, trim: true },
  skill: { type: String, default: '', trim: true },
}, { _id: false });

const dynamicRoleSchema = new mongoose.Schema({
  role_id: { type: String, required: true, unique: true, trim: true },
  base_devtype: { type: String, required: true, trim: true },
  normalized_key: { type: String, required: true, trim: true },
  experience_level: { type: String, required: true, default: 'Not Specified', trim: true },
  category: { type: String, required: true, trim: true },
  top_required_skills: { type: [String], default: [] },
  roadmap: { type: [roadmapStepSchema], default: [] },
  source: { type: String, enum: ['jd_ingested'], default: 'jd_ingested' },
  status: { type: String, enum: ['approved', 'pending', 'rejected'], default: 'pending' },
}, { timestamps: true });

dynamicRoleSchema.index({ normalized_key: 1 }, { unique: true });

dynamicRoleSchema.statics.normalizeRoleKey = normalizeRoleKey;
dynamicRoleSchema.statics.buildDefaultRoadmap = buildDefaultRoadmap;
dynamicRoleSchema.statics.filterRoleSkills = filterRoleSkills;

const DynamicRole = mongoose.model('DynamicRole', dynamicRoleSchema);
DynamicRole.normalizeRoleKey = normalizeRoleKey;
DynamicRole.buildDefaultRoadmap = buildDefaultRoadmap;
DynamicRole.filterRoleSkills = filterRoleSkills;

module.exports = DynamicRole;
module.exports.normalizeRoleKey = normalizeRoleKey;
module.exports.buildDefaultRoadmap = buildDefaultRoadmap;
module.exports.filterRoleSkills = filterRoleSkills;
