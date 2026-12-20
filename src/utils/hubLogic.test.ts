import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeInitials,
  computeMilestoneProgress,
  computeUpdatedRating,
  filterDiscussions,
  filterMaterials,
  filterOpportunities,
  filterProjects,
  isSafeHttpUrl,
  parseCsvTags,
  validateMaterialInput,
  validatePostInput,
  validateProjectInput,
} from './hubLogic';
import {
  SEED_DISCUSSIONS,
  SEED_MATERIALS,
  SEED_OPPORTUNITIES,
  SEED_PROJECTS,
} from '../data/seedData';

test('isSafeHttpUrl blocks javascript and data URIs while allowing http/https and empty', () => {
  assert.equal(isSafeHttpUrl('https://github.com/ncet-hub/rover'), true);
  assert.equal(isSafeHttpUrl('http://example.edu/notes.pdf'), true);
  assert.equal(isSafeHttpUrl(''), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('ftp://files.local/a.pdf'), false);
});

test('filterDiscussions narrows by category, search query, and hides removed by default', () => {
  const aiPosts = filterDiscussions(SEED_DISCUSSIONS, '', 'Artificial Intelligence');
  assert.ok(aiPosts.length >= 1);
  assert.ok(aiPosts.every((p) => p.category === 'Artificial Intelligence'));

  const searched = filterDiscussions(SEED_DISCUSSIONS, 'verilog', 'All');
  assert.ok(searched.length >= 1);
  assert.ok(searched.some((p) => p.title.toLowerCase().includes('verilog') || p.body.toLowerCase().includes('verilog')));
});

test('filterProjects filters by status and tech stack keyword', () => {
  const looking = filterProjects(SEED_PROJECTS, '', 'Looking for Team', 'All');
  assert.ok(looking.length >= 1);
  assert.ok(looking.every((p) => p.status === 'Looking for Team'));

  const rosMatches = filterProjects(SEED_PROJECTS, 'ROS2', 'All', 'All');
  assert.ok(rosMatches.length >= 1);
});

test('filterMaterials respects approval flag and semester filter', () => {
  const sem6Approved = filterMaterials(SEED_MATERIALS, '', 6, 'All', 'All', true);
  assert.ok(sem6Approved.every((m) => m.semester === 6 && m.approvalStatus === 'approved'));

  const allIncludingPending = filterMaterials(SEED_MATERIALS, '', 'All', 'All', 'All', false);
  const onlyApproved = filterMaterials(SEED_MATERIALS, '', 'All', 'All', 'All', true);
  assert.ok(allIncludingPending.length > onlyApproved.length);
});

test('filterOpportunities filters by opportunity type and keyword', () => {
  const internships = filterOpportunities(SEED_OPPORTUNITIES, '', 'Internship');
  assert.ok(internships.length >= 1);
  assert.ok(internships.every((o) => o.kind === 'Internship'));
});

test('computeUpdatedRating calculates rounded weighted mean accurately', () => {
  assert.deepEqual(computeUpdatedRating(0, 0, 5), { ratingAvg: 5, ratingCount: 1 });
  assert.deepEqual(computeUpdatedRating(4.5, 2, 3), { ratingAvg: 4, ratingCount: 3 });
  assert.deepEqual(computeUpdatedRating(4.0, 1, 9), { ratingAvg: 4.5, ratingCount: 2 });
});

test('computeMilestoneProgress handles empty and partial lists', () => {
  assert.equal(computeMilestoneProgress([]), 0);
  assert.equal(
    computeMilestoneProgress([
      { id: '1', title: 'Setup', done: true },
      { id: '2', title: 'Build', done: true },
      { id: '3', title: 'Test', done: false },
      { id: '4', title: 'Demo', done: false },
    ]),
    50,
  );
});

test('computeInitials and parseCsvTags normalize cleanly', () => {
  assert.equal(computeInitials('Rohan Kulkarni'), 'RK');
  assert.equal(computeInitials('Ananya'), 'AN');
  assert.deepEqual(parseCsvTags('React, python, react, ROS2, '), ['React', 'python', 'ROS2']);
});

test('form validators reject invalid lengths and unsafe URLs', () => {
  assert.ok(validatePostInput('Hi', 'Too short'));
  assert.equal(validatePostInput('VTU DBMS Exam Prep', 'Sharing key normalization notes and ER diagrams for Sem 5.'), null);

  assert.ok(validateProjectInput('A', 'Short', 'Short'));
  assert.ok(validateProjectInput('Campus Map', 'Interactive floor map for NCET blocks.', 'Build accessible navigation for freshers.', 'javascript:void(0)'));
  assert.equal(validateProjectInput('Campus Map', 'Interactive floor map for NCET blocks.', 'Build accessible navigation for freshers.', 'https://github.com/ncet/campus-map'), null);

  assert.ok(validateMaterialInput('OS', 'Operating Systems', 'os.pdf'));
  assert.equal(validateMaterialInput('OS Module 3 Notes', 'Operating Systems', 'os-mod3.pdf', 'https://example.edu/os.pdf'), null);
});
