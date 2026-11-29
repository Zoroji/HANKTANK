import { BOTS } from './bots.js';
import { MAPS } from './maps.js';
import { TurnPhase } from './types.js';
import { GameManager } from './game.js';

let selectedP1BotId = 'xebes';
let selectedP2BotId = 'dinobot';
let selectedMapId = 'neo_city';
let isAiMode = true;

let game = null;
let lastTime = performance.now();

// DOM Elements
const canvas = document.getElementById('game-canvas');
const lobbyScreen = document.getElementById('lobby-screen');
const hudOverlay = document.getElementById('hud-overlay');
const botGrid = document.getElementById('bot-grid');
const mapList = document.getElementById('map-list');
const btnStartMatch = document.getElementById('btn-start-match');
const btnRematch = document.getElementById('btn-rematch');
const btnToLobby = document.getElementById('btn-to-lobby');

const modeAiBtn = document.getElementById('mode-ai');
const mode2pBtn = document.getElementById('mode-2p');

const p1HpText = document.getElementById('p1-hp-text');
const p1HpFill = document.getElementById('p1-health-fill');
const p2HpText = document.getElementById('p2-hp-text');
const p2HpFill = document.getElementById('p2-health-fill');
const turnTimerEl = document.getElementById('turn-timer');
const phaseLabelEl = document.getElementById('phase-label');

const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
const btnJump = document.getElementById('btn-jump');
const btnFire = document.getElementById('btn-fire');
const btnShield = document.getElementById('btn-shield');

function init() {
  populateLobby();
  setupEventListeners();

  game = new GameManager(canvas, updateHUD);
  requestAnimationFrame(gameLoop);
}

function populateLobby() {
  // 1. Populate All 10 Unlocked Bots
  botGrid.innerHTML = '';
  BOTS.forEach((bot) => {
    const card = document.createElement('div');
    card.className = `bot-card ${bot.id === selectedP1BotId ? 'selected' : ''}`;
    card.onclick = () => selectBot(bot.id);

    card.innerHTML = `
      <img src="${bot.icon}" alt="${bot.name}" class="bot-icon" onerror="this.src='assets/iap_badge_brawlbots.webp'">
      <div class="bot-name" style="color: ${bot.color}">${bot.name}</div>
      <div class="bot-stats-bar">HP: ${bot.hp} • ${bot.class}</div>
      <div style="font-size: 0.65rem; color: #00ff66; margin-top: 2px;">UNLOCKED</div>
    `;
    botGrid.appendChild(card);
  });

  // 2. Populate Map Selector (Requirement 1: Choose Map)
  mapList.innerHTML = '';
  MAPS.forEach((map) => {
    const card = document.createElement('div');
    card.className = `map-card ${map.id === selectedMapId ? 'selected' : ''}`;
    card.onclick = () => selectMap(map.id);

    card.innerHTML = `
      <div class="map-preview ${map.theme}">${map.theme}</div>
      <div class="map-info">
        <div class="map-title">${map.name}</div>
        <div class="map-desc">${map.description}</div>
      </div>
    `;
    mapList.appendChild(card);
  });
}

function selectBot(id) {
  selectedP1BotId = id;
  // Automatically select a different bot for opponent
  const others = BOTS.filter(b => b.id !== id);
  selectedP2BotId = others[Math.floor(Math.random() * others.length)].id;
  populateLobby();
}

function selectMap(id) {
  selectedMapId = id;
  populateLobby();
}

function setupEventListeners() {
  // Opponent Mode Toggle
  modeAiBtn.onclick = () => {
    isAiMode = true;
    modeAiBtn.style.borderColor = '#00f0ff';
    mode2pBtn.style.borderColor = 'rgba(255, 255, 255, 0.2)';
  };
  mode2pBtn.onclick = () => {
    isAiMode = false;
    mode2pBtn.style.borderColor = '#00f0ff';
    modeAiBtn.style.borderColor = 'rgba(255, 255, 255, 0.2)';
  };

  // Start Match
  btnStartMatch.onclick = () => {
    lobbyScreen.classList.add('hidden');
    hudOverlay.classList.remove('hidden');
    game.startMatch(selectedP1BotId, selectedP2BotId, selectedMapId, isAiMode);
  };

  // Rematch
  btnRematch.onclick = () => {
    document.getElementById('gameover-screen').classList.add('hidden');
    game.startMatch(selectedP1BotId, selectedP2BotId, selectedMapId, isAiMode);
  };

  // Return to Lobby
  btnToLobby.onclick = () => {
    document.getElementById('gameover-screen').classList.add('hidden');
    hudOverlay.classList.add('hidden');
    lobbyScreen.classList.remove('hidden');
    game.phase = TurnPhase.LOBBY;
  };

  // Keyboard controls
  window.addEventListener('keydown', (e) => {
    if (game.phase !== TurnPhase.PLANNING) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') {
      if (game.p1) game.p1.moveInput = -1;
    } else if (e.key === 'ArrowRight' || e.key === 'd') {
      if (game.p1) game.p1.moveInput = 1;
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === ' ') {
      if (game.p1) game.p1.jumpRequested = true;
    } else if (e.key === 'Enter') {
      submitP1Ready();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'ArrowRight' || e.key === 'd') {
      if (game.p1) game.p1.moveInput = 0;
    }
  });

  // Mobile D-pad Touch Events
  setupTouchButton(btnLeft, (active) => {
    if (game.p1) game.p1.moveInput = active ? -1 : 0;
  });
  setupTouchButton(btnRight, (active) => {
    if (game.p1) game.p1.moveInput = active ? 1 : 0;
  });
  setupTouchButton(btnJump, (active) => {
    if (active && game.p1) game.p1.jumpRequested = true;
  });

  btnShield.onclick = () => {
    if (game.p1 && !game.p1.hasShield) {
      game.p1.hasShield = true;
      game.playSound('shield');
      game.addFloatingText(game.p1.x, game.p1.y - 30, 'SHIELD DEPLOYED', '#00f0ff');
      updateHUD();
    }
  };

  btnFire.onclick = submitP1Ready;

  // Aim Dragging on Canvas (Mouse & Touch)
  const handleAim = (clientX, clientY) => {
    if (game.phase !== TurnPhase.PLANNING || !game.p1) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = game.width / rect.width;
    const scaleY = game.height / rect.height;
    const mouseX = (clientX - rect.left) * scaleX;
    const mouseY = (clientY - rect.top) * scaleY;

    // Vector from player to cursor
    const dx = mouseX - game.p1.x;
    const dy = mouseY - (game.p1.y - 10);
    game.aimAngle = Math.atan2(dy, dx);
    const dist = Math.hypot(dx, dy);
    game.aimPower = Math.min(850, Math.max(300, dist * 2.2));
  };

  canvas.addEventListener('mousedown', (e) => {
    game.aimDragging = true;
    handleAim(e.clientX, e.clientY);
  });
  window.addEventListener('mousemove', (e) => {
    if (game.aimDragging) handleAim(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', () => {
    game.aimDragging = false;
  });

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length > 0) {
      game.aimDragging = true;
      handleAim(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    if (game.aimDragging && e.touches.length > 0) {
      handleAim(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: false });
  canvas.addEventListener('touchend', () => {
    game.aimDragging = false;
  });
}

function setupTouchButton(el, callback) {
  el.addEventListener('mousedown', () => callback(true));
  el.addEventListener('mouseup', () => callback(false));
  el.addEventListener('mouseleave', () => callback(false));

  el.addEventListener('touchstart', (e) => {
    e.preventDefault();
    callback(true);
  }, { passive: false });
  el.addEventListener('touchend', (e) => {
    e.preventDefault();
    callback(false);
  }, { passive: false });
}

function submitP1Ready() {
  if (game.phase !== TurnPhase.PLANNING || !game.p1) return;
  game.submitPlayerAction(1, {
    shot: { angle: game.aimAngle, power: game.aimPower }
  });
  btnFire.style.background = '#00ff66';
  btnFire.textContent = 'LOCKED';
}

function updateHUD() {
  if (!game || !game.p1 || !game.p2) return;

  p1HpText.textContent = `${Math.round(game.p1.hp)} / ${game.p1.maxHp}`;
  p1HpFill.style.width = `${Math.max(0, (game.p1.hp / game.p1.maxHp) * 100)}%`;

  p2HpText.textContent = `${Math.round(game.p2.hp)} / ${game.p2.maxHp}`;
  p2HpFill.style.width = `${Math.max(0, (game.p2.hp / game.p2.maxHp) * 100)}%`;

  turnTimerEl.textContent = Math.ceil(game.turnTimer);

  if (game.phase === TurnPhase.PLANNING) {
    phaseLabelEl.textContent = 'PLANNING PHASE';
    phaseLabelEl.style.color = '#00f0ff';
    btnFire.textContent = 'READY';
    btnFire.style.background = 'linear-gradient(135deg, #ff0055 0%, #ff5500 100%)';
  } else if (game.phase === TurnPhase.RESOLVING) {
    phaseLabelEl.textContent = 'SIMULTANEOUS RESOLUTION';
    phaseLabelEl.style.color = '#ffaa00';
  }
}

function gameLoop(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  if (game.phase !== TurnPhase.LOBBY) {
    game.update(dt);
    game.render();
    updateHUD();
  }

  requestAnimationFrame(gameLoop);
}

// Start on DOM ready
window.addEventListener('DOMContentLoaded', init);
