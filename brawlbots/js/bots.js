import { WeaponType } from './types.js';

/**
 * Complete Brawlbots Combatant Roster.
 * Every bot is unlocked for all players.
 */
export const BOTS = [
  {
    id: 'xebes',
    name: 'Xebes',
    title: 'Acrobatic Skirmisher',
    class: 'Light',
    hp: 95,
    maxHp: 95,
    speed: 190,
    jumpForce: 480,
    weight: 0.85,
    accuracy: 0.95,
    icon: 'assets/iap_game_tanks_xebes.webp',
    color: '#00f0ff',
    weapon: {
      type: WeaponType.DUAL_ROCKET,
      name: 'Twin Thruster Rockets',
      damage: 28,
      count: 2,
      spread: 0.08,
      blastRadius: 36,
      projectileSpeed: 620,
      description: 'Launches two tandem rockets in high-velocity flight.'
    }
  },
  {
    id: 'dinobot',
    name: 'Rex Dinobot',
    title: 'Heavy Juggernaut',
    class: 'Heavy',
    hp: 125,
    maxHp: 125,
    speed: 130,
    jumpForce: 410,
    weight: 1.35,
    accuracy: 0.85,
    icon: 'assets/iap_game_tanks_dinobot.webp',
    color: '#ff5500',
    weapon: {
      type: WeaponType.FLAME_BURST,
      name: 'Magma Cannon',
      damage: 48,
      count: 1,
      blastRadius: 52,
      projectileSpeed: 560,
      description: 'Heavy thermal explosive shell creating massive blast craters.'
    }
  },
  {
    id: 'peacemaker',
    name: 'Peacemaker',
    title: 'Cluster Artillery',
    class: 'Medium',
    hp: 105,
    maxHp: 105,
    speed: 155,
    jumpForce: 440,
    weight: 1.05,
    accuracy: 0.90,
    icon: 'assets/iap_game_tanks_peacemaker.webp',
    color: '#ffcc00',
    weapon: {
      type: WeaponType.CLUSTER_BOMB,
      name: 'Cluster Ordinance',
      damage: 22,
      count: 3,
      spread: 0.14,
      blastRadius: 32,
      projectileSpeed: 580,
      description: 'Splits mid-air into 3 devastating submunitions.'
    }
  },
  {
    id: 'mjolnir',
    name: 'Mjölnir',
    title: 'Shock Breaker',
    class: 'Medium',
    hp: 100,
    maxHp: 100,
    speed: 160,
    jumpForce: 450,
    weight: 1.0,
    accuracy: 0.92,
    icon: 'assets/iap_game_tanks_mjolnir.webp',
    color: '#b000ff',
    weapon: {
      type: WeaponType.CHAIN_LIGHTNING,
      name: 'Arc Discharge',
      damage: 42,
      count: 1,
      blastRadius: 40,
      projectileSpeed: 700,
      description: 'Supercharged plasma bolt with hyper-velocity trajectory.'
    }
  },
  {
    id: 'shinobi',
    name: 'Shinobi',
    title: 'Shadow Assassin',
    class: 'Light',
    hp: 85,
    maxHp: 85,
    speed: 210,
    jumpForce: 510,
    weight: 0.8,
    accuracy: 0.98,
    icon: 'assets/iap_game_tanks_shinobi3.webp',
    color: '#00ff88',
    weapon: {
      type: WeaponType.TELEPORT_DART,
      name: 'Kunai Pulse',
      damage: 38,
      count: 1,
      blastRadius: 30,
      projectileSpeed: 740,
      description: 'Pinpoint precision dart with evasive smoke burst.'
    }
  },
  {
    id: 'sentinel',
    name: 'Sentinel',
    title: 'Aegis Guardian',
    class: 'Heavy',
    hp: 130,
    maxHp: 130,
    speed: 120,
    jumpForce: 400,
    weight: 1.4,
    accuracy: 0.88,
    icon: 'assets/iap_game_tanks_sentinel.webp',
    color: '#0088ff',
    weapon: {
      type: WeaponType.RAILGUN,
      name: 'Kinetic Railgun',
      damage: 50,
      count: 1,
      blastRadius: 44,
      projectileSpeed: 760,
      description: 'Heavy armor-piercing kinetic projectile.'
    }
  },
  {
    id: 'riptide',
    name: 'Riptide',
    title: 'Hover Cruiser',
    class: 'Medium',
    hp: 100,
    maxHp: 100,
    speed: 175,
    jumpForce: 460,
    weight: 0.95,
    accuracy: 0.91,
    icon: 'assets/iap_game_tanks_riptide.webp',
    color: '#00e5ff',
    weapon: {
      type: WeaponType.PULSE_WAVE,
      name: 'Vortex Torpedo',
      damage: 40,
      count: 1,
      blastRadius: 45,
      projectileSpeed: 600,
      description: 'Disruptive energy sphere with powerful knockback wave.'
    }
  },
  {
    id: 'nano',
    name: 'Nano',
    title: 'Siege Artillery',
    class: 'Heavy',
    hp: 120,
    maxHp: 120,
    speed: 135,
    jumpForce: 420,
    weight: 1.25,
    accuracy: 0.88,
    icon: 'assets/iap_badge_brawlbots.webp',
    color: '#ff0077',
    weapon: {
      type: WeaponType.MORTAR,
      name: 'Bounce Mortar',
      damage: 46,
      count: 1,
      blastRadius: 48,
      projectileSpeed: 590,
      description: 'Bouncing explosive mortar shell that detonates on second impact.'
    }
  },
  {
    id: 'panzer',
    name: 'Panzer',
    title: 'Armored Howitzer',
    class: 'Medium',
    hp: 110,
    maxHp: 110,
    speed: 150,
    jumpForce: 435,
    weight: 1.15,
    accuracy: 0.93,
    icon: 'assets/iap_bubble_brawlbots.webp',
    color: '#ffaa00',
    weapon: {
      type: WeaponType.CANNON,
      name: 'Heavy Howitzer',
      damage: 44,
      count: 1,
      blastRadius: 42,
      projectileSpeed: 640,
      description: 'Standard military high-explosive tank shell.'
    }
  },
  {
    id: 'raptor',
    name: 'Raptor',
    title: 'Assault Striker',
    class: 'Medium',
    hp: 105,
    maxHp: 105,
    speed: 170,
    jumpForce: 470,
    weight: 0.95,
    accuracy: 0.94,
    icon: 'assets/iap_frame_brawlbots.webp',
    color: '#7000ff',
    weapon: {
      type: WeaponType.DUAL_ROCKET,
      name: 'Micro-Shield Autocannon',
      damage: 32,
      count: 2,
      spread: 0.06,
      blastRadius: 34,
      projectileSpeed: 660,
      description: 'Fires twin high-speed kinetic rounds protected by forward shields.'
    }
  }
];

export function getBotById(id) {
  return BOTS.find(b => b.id === id) || BOTS[0];
}
