const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const DynamicRole = require('../models/DynamicRole');
const { createDynamicRoleFromJd } = require('../services/dynamicRoleIngestion');
const { loadBaseRoleCatalog, parseCsv } = require('../services/roleCatalog');

const fixtures = path.join(__dirname, 'fixtures');

test('CSV parser preserves commas and escaped quotes in quoted cells', () => {
  assert.deepEqual(parseCsv('name,skills\n"Data Engineer","SQL, ""Spark"""'), [
    { name: 'Data Engineer', skills: 'SQL, "Spark"' },
  ]);
});

test('base catalog keeps quoted skill lists and filters low-signal roadmap steps', () => {
  const [role] = loadBaseRoleCatalog(
    path.join(fixtures, 'roles.csv'),
    path.join(fixtures, 'roadmaps.csv')
  );

  assert.deepEqual(role.skills, ['Python', 'SQL', 'Apache Spark']);
  assert.deepEqual(role.roadmap.map((step) => step.skill), ['Python', 'SQL']);
});

test('role keys normalize case and whitespace, and default roadmaps contain four clean weeks', () => {
  assert.equal(
    DynamicRole.normalizeRoleKey('  Quantum   Data Engineer ', ' Senior '),
    'quantum data engineer::senior'
  );
  const roadmap = DynamicRole.buildDefaultRoadmap(
    'Quantum Data Engineer',
    ['Python', 'Visual Studio Code', 'SQL', 'ChatGPT']
  );
  assert.equal(roadmap.length, 4);
  assert.ok(roadmap.every((step, index) => step.week === index + 1));
  assert.ok(roadmap.every((step) => !/Visual Studio Code|ChatGPT/i.test(step.topic)));
});

test('JD ingestion skips base roles and deduplicates existing normalized roles', async () => {
  let createCalls = 0;
  const model = {
    normalizeRoleKey: DynamicRole.normalizeRoleKey,
    filterRoleSkills: DynamicRole.filterRoleSkills,
    buildDefaultRoadmap: DynamicRole.buildDefaultRoadmap,
    findOne: async () => ({ role_id: 'already-present' }),
    create: async () => {
      createCalls += 1;
      return { role_id: 'new-role' };
    },
  };

  const baseRoles = [{
    normalized_key: DynamicRole.normalizeRoleKey('Existing Analyst', 'Mid-Level'),
  }];
  const baseDuplicate = await createDynamicRoleFromJd({
    roleTitle: 'Existing Analyst',
    experienceLevel: 'Mid-Level',
    baseRoles,
    DynamicRoleModel: model,
  });
  assert.equal(baseDuplicate, null);

  const existingDuplicate = await createDynamicRoleFromJd({
    roleTitle: 'Quantum Data Engineer',
    experienceLevel: 'Senior',
    baseRoles,
    DynamicRoleModel: model,
  });
  assert.equal(existingDuplicate, null);
  assert.equal(createCalls, 0);
});

test('JD ingestion treats a duplicate-key insert race as a deduplicated role', async () => {
  const model = {
    normalizeRoleKey: DynamicRole.normalizeRoleKey,
    filterRoleSkills: DynamicRole.filterRoleSkills,
    buildDefaultRoadmap: DynamicRole.buildDefaultRoadmap,
    findOne: async () => null,
    create: async () => {
      const error = new Error('Duplicate key');
      error.code = 11000;
      error.keyPattern = { normalized_key: 1 };
      throw error;
    },
  };

  const created = await createDynamicRoleFromJd({
    roleTitle: 'Quantum Data Engineer',
    experienceLevel: 'Senior',
    skills: ['Python'],
    DynamicRoleModel: model,
  });
  assert.equal(created, null);
});
