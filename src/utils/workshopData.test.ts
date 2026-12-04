import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROJECTS,
  SCENE_PRESETS,
  TEAM_MEMBERS,
  validateModelFile,
  computeNormalizedModelTransform,
  clampExplodeFactor,
  computePartOffset,
  resolveInitialRoute,
} from './workshopData';

test('scene presets include Droid Bot as the featured interactive model', () => {
  assert.equal(SCENE_PRESETS.length, 4);
  assert.equal(SCENE_PRESETS[0].id, 'droid');
  assert.equal(SCENE_PRESETS[0].label, 'Droid Bot');
});

test('team roster preserves all four collaborative presenters', () => {
  assert.equal(TEAM_MEMBERS.length, 4);
  assert.deepEqual(
    TEAM_MEMBERS.map((m) => m.name),
    [
      'Aarnav Singh',
      'Viraaj Diwakar',
      'Sparsh Sharma',
      'Parth Varshney',
    ],
  );
});

test('projects reference the three supplied renders without distortion', () => {
  assert.equal(PROJECTS.length, 3);
  assert.equal(PROJECTS[0].imageSrc, '/assets/aistudio/iss-space-station_7a8d2ded.png');
  assert.equal(PROJECTS[1].imageSrc, '/assets/aistudio/donut-coffee_994be9f7.jpg');
  assert.equal(PROJECTS[2].imageSrc, '/assets/aistudio/BOT_bfa01647.jpeg');
});

test('validateModelFile accepts .glb/.gltf and rejects invalid or empty files', () => {
  const okGlb = validateModelFile('station.glb', 1024 * 500);
  assert.equal(okGlb.valid, true);
  assert.equal(okGlb.extension, 'glb');

  const okGltf = validateModelFile('DonutScene.GLTF', 2048);
  assert.equal(okGltf.valid, true);
  assert.equal(okGltf.extension, 'gltf');

  const badExt = validateModelFile('scene.blend', 2048);
  assert.equal(badExt.valid, false);
  assert.match(badExt.message, /\.glb or \.gltf/i);

  const emptyFile = validateModelFile('empty.glb', 0);
  assert.equal(emptyFile.valid, false);

  const oversized = validateModelFile('huge.glb', 60 * 1024 * 1024);
  assert.equal(oversized.valid, false);
});

test('computeNormalizedModelTransform centers X/Z and grounds bottom Y at 0', () => {
  const result = computeNormalizedModelTransform(
    { x: 4, y: 2, z: 2 },
    { x: 2, y: 3, z: -1 },
    2,
  );
  assert.equal(result.scale, 0.5);
  assert.equal(result.offset.x, -1);
  // bottomY = 3 - 2*0.5 = 2; offset.y = -2 * 0.5 = -1
  assert.equal(result.offset.y, -1);
  assert.equal(result.offset.z, 0.5);
});

test('explode helpers clamp range and displace parts cleanly', () => {
  assert.equal(clampExplodeFactor(-0.4), 0);
  assert.equal(clampExplodeFactor(1.7), 1);
  assert.equal(clampExplodeFactor(Number.NaN), 0);

  const displaced = computePartOffset([1, 2, 3], [0, 2, -1], 0.5);
  assert.deepEqual(displaced, [1, 3, 2.5]);
});

test('resolveInitialRoute supports autostart=1 and project/droid deep links', () => {
  const auto = resolveInitialRoute('?autostart=1', '');
  assert.equal(auto.page, 'projects');
  assert.equal(auto.autostartStudio, true);
  assert.equal(auto.initialScene, 'iss');

  const droid = resolveInitialRoute('', '#droid');
  assert.equal(droid.page, 'projects');
  assert.equal(droid.initialScene, 'droid');
  assert.equal(droid.sectionAnchor, 'studio-lab');

  const donut = resolveInitialRoute('', '#donut');
  assert.equal(donut.page, 'projects');
  assert.equal(donut.initialScene, 'donut');
  assert.equal(donut.sectionAnchor, 'donut');

  const team = resolveInitialRoute('', '#team');
  assert.equal(team.page, 'team');
});
