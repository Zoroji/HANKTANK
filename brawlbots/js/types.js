/**
 * Brawlbots Core Domain Models
 * Grounded in principle-model-the-domain.
 */

export const TurnPhase = {
  LOBBY: 'LOBBY',
  PLANNING: 'PLANNING',
  RESOLVING: 'RESOLVING',
  ROUND_END: 'ROUND_END',
  GAME_OVER: 'GAME_OVER'
};

export const PickupType = {
  HEALTH: 'HEALTH',       // Restores 30 HP
  SHIELD: 'SHIELD',       // Blocks 50% damage
  DYNAMITE: 'DYNAMITE',   // 1.5x damage on next hit
  CRYO: 'CRYO',           // Freeze 1 round
  LANDMINE: 'LANDMINE'    // Deals 30 damage on touch
};

export const WeaponType = {
  CANNON: 'CANNON',
  MORTAR: 'MORTAR',
  DUAL_ROCKET: 'DUAL_ROCKET',
  CLUSTER_BOMB: 'CLUSTER_BOMB',
  CHAIN_LIGHTNING: 'CHAIN_LIGHTNING',
  RAILGUN: 'RAILGUN',
  PULSE_WAVE: 'PULSE_WAVE',
  TELEPORT_DART: 'TELEPORT_DART',
  FLAME_BURST: 'FLAME_BURST'
};
