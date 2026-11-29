/**
 * Brawlbots Automated Domain and Physics Verification Suite
 * Grounded in principle-prove-it-works and principle-test-behavior-not-implementation.
 */

import assert from 'node:assert';
import { BOTS, getBotById } from '../js/bots.js';
import { MAPS, getMapById } from '../js/maps.js';
import { PhysicsEngine } from '../js/physics.js';

console.log('--- Starting Brawlbots Verification Suite ---');

// 1. Verify Bot Roster (All 10 Bots Unlocked)
console.log('1. Verifying all 10 bots unlocked...');
assert.strictEqual(BOTS.length, 10, 'Expected exactly 10 bots in the roster');
const expectedIds = ['xebes', 'dinobot', 'peacemaker', 'mjolnir', 'shinobi', 'sentinel', 'riptide', 'nano', 'panzer', 'raptor'];
for (const id of expectedIds) {
  const bot = getBotById(id);
  assert.ok(bot, `Bot ${id} should exist`);
  assert.ok(bot.hp > 0, `Bot ${id} should have positive HP`);
  assert.ok(bot.weapon, `Bot ${id} should have a weapon equipped`);
  assert.ok(bot.speed > 0, `Bot ${id} should have movement speed`);
  assert.ok(bot.jumpForce > 0, `Bot ${id} should have jump force`);
}
console.log('✓ All 10 bots verified with valid stats and weapon profiles.');

// 2. Verify Map Selection (Requirement 1: Custom Map Select)
console.log('2. Verifying custom map selections...');
assert.strictEqual(MAPS.length, 3, 'Expected 3 distinct selectable maps');
const mapIds = ['neo_city', 'cryo_glacier', 'iron_foundry'];
for (const mid of mapIds) {
  const map = getMapById(mid);
  assert.ok(map, `Map ${mid} should exist`);
  assert.ok(map.platforms.length >= 4, `Map ${mid} should have at least 4 platform segments`);
  assert.strictEqual(map.spawnPoints.length, 2, `Map ${mid} should have 2 spawn points`);
  assert.ok(map.gravity > 0, `Map ${mid} should have positive gravity`);
}
console.log('✓ All 3 custom battle maps verified with platforms and spawn points.');

// 3. Verify 2D Ballistic Trajectory Calculation
console.log('3. Verifying parabolic trajectory physics...');
const physics = new PhysicsEngine();
const neoMap = getMapById('neo_city');
const pts = physics.calculateTrajectory(200, 300, 500, -500, neoMap.gravity, neoMap.platforms, 20);
assert.ok(pts.length > 5, 'Trajectory should generate multiple discrete sample points');
assert.strictEqual(pts[0].x, 200, 'Start point X should match launch X');
assert.strictEqual(pts[0].y, 300, 'Start point Y should match launch Y');
// Second point should be higher (lower Y in screen coordinates) due to upward velocity
assert.ok(pts[1].y < pts[0].y, 'Upward velocity should decrease Y screen coordinates');
console.log('✓ Ballistic trajectory simulation verified.');

// 4. Verify Projectile Tank Collision and Damage
console.log('4. Verifying projectile-tank collision resolution...');
const targetBot = {
  id: 2,
  playerId: 2,
  x: 500,
  y: 400,
  isDead: false
};
const projectile = {
  x: 480,
  y: 400,
  vx: 400,
  vy: 0,
  ownerId: 1
};
const res = physics.updateProjectile(projectile, 0.05, neoMap.gravity, neoMap.platforms, [targetBot]);
assert.strictEqual(res.hit, true, 'Projectile should hit target tank');
assert.strictEqual(res.type, 'TANK', 'Collision type should be TANK');
assert.strictEqual(res.target.playerId, 2, 'Hit target should be player 2');
console.log('✓ Projectile collision detection verified.');

console.log('==============================================');
console.log('ALL VERIFICATION TESTS PASSED SUCCESSFULLY (4/4)!');
console.log('==============================================');
