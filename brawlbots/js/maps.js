/**
 * Brawlbots Arenas with Custom Player Map Selection
 * Requirement 1: Players can pick their arena in the lobby.
 */

export const MAPS = [
  {
    id: 'neo_city',
    name: 'Neo City',
    theme: 'neocity',
    description: 'High-tech skyline with two-tier suspended steel catwalks and tactical drop-holes.',
    bgGradient: ['#09122c', '#151c38', '#050711'],
    neonColor: '#00f0ff',
    gravity: 920,
    friction: 0.88,
    backgroundImage: 'assets/arena_neocity.png',
    spawnPoints: [
      { x: 260, y: 380, facing: 1 },
      { x: 880, y: 380, facing: -1 }
    ],
    platforms: [
      // Upper tier left
      { x: 50, y: 440, width: 220, height: 26, destructible: true, color: '#1f2942', edgeColor: '#00f0ff' },
      // Upper tier middle
      { x: 340, y: 440, width: 240, height: 26, destructible: true, color: '#1f2942', edgeColor: '#00f0ff' },
      // Upper tier right
      { x: 650, y: 440, width: 220, height: 26, destructible: true, color: '#1f2942', edgeColor: '#00f0ff' },
      // Upper far right sniper ledge
      { x: 940, y: 440, width: 180, height: 26, destructible: true, color: '#1f2942', edgeColor: '#00f0ff' },

      // Lower tier ground platform with middle hazard gap
      { x: 40, y: 640, width: 500, height: 32, destructible: true, color: '#161d30', edgeColor: '#00f0ff' },
      { x: 620, y: 640, width: 500, height: 32, destructible: true, color: '#161d30', edgeColor: '#00f0ff' }
    ],
    items: [
      { type: 'SHIELD', x: 740, y: 560 },
      { type: 'DYNAMITE', x: 840, y: 600 },
      { type: 'HEALTH', x: 990, y: 390 }
    ]
  },
  {
    id: 'cryo_glacier',
    name: 'Cryo Glacier',
    theme: 'cryo',
    description: 'Glacial cavern with low-friction ice surfaces, deep abyss, and cryogenic pickups.',
    bgGradient: ['#031926', '#0a3654', '#020d14'],
    neonColor: '#48cae4',
    gravity: 880,
    friction: 0.97, // Slippery ice physics!
    spawnPoints: [
      { x: 220, y: 360, facing: 1 },
      { x: 920, y: 360, facing: -1 }
    ],
    platforms: [
      // Left ice shelf
      { x: 60, y: 400, width: 260, height: 28, destructible: true, color: '#1a4968', edgeColor: '#90e0ef' },
      // Right ice shelf
      { x: 840, y: 400, width: 260, height: 28, destructible: true, color: '#1a4968', edgeColor: '#90e0ef' },
      // Floating center bridge
      { x: 460, y: 480, width: 240, height: 22, destructible: true, color: '#25597d', edgeColor: '#caf0f8' },
      // Lower bottom floes
      { x: 100, y: 650, width: 380, height: 30, destructible: true, color: '#14364d', edgeColor: '#00b4d8' },
      { x: 680, y: 650, width: 380, height: 30, destructible: true, color: '#14364d', edgeColor: '#00b4d8' }
    ],
    items: [
      { type: 'CRYO', x: 580, y: 440 },
      { type: 'HEALTH', x: 180, y: 350 },
      { type: 'SHIELD', x: 960, y: 350 }
    ]
  },
  {
    id: 'iron_foundry',
    name: 'Iron Foundry',
    theme: 'foundry',
    description: 'Industrial smelting forge with molten hazards, heavy armor barriers, and close-quarters corridors.',
    bgGradient: ['#2b0908', '#471311', '#140303'],
    neonColor: '#ffaa00',
    gravity: 980,
    friction: 0.85,
    spawnPoints: [
      { x: 200, y: 360, facing: 1 },
      { x: 940, y: 360, facing: -1 }
    ],
    platforms: [
      // Left upper crane platform
      { x: 80, y: 380, width: 250, height: 30, destructible: false, color: '#40201d', edgeColor: '#ff7700' },
      // Right upper crane platform
      { x: 830, y: 380, width: 250, height: 30, destructible: false, color: '#40201d', edgeColor: '#ff7700' },
      // Central high catwalk
      { x: 420, y: 330, width: 320, height: 24, destructible: true, color: '#40201d', edgeColor: '#ffaa00' },
      // Lower steel deck
      { x: 160, y: 620, width: 350, height: 32, destructible: true, color: '#2e1411', edgeColor: '#ff5500' },
      { x: 650, y: 620, width: 350, height: 32, destructible: true, color: '#2e1411', edgeColor: '#ff5500' }
    ],
    items: [
      { type: 'LANDMINE', x: 580, y: 300 },
      { type: 'DYNAMITE', x: 300, y: 580 },
      { type: 'HEALTH', x: 850, y: 580 }
    ]
  }
];

export function getMapById(id) {
  return MAPS.find(m => m.id === id) || MAPS[0];
}
