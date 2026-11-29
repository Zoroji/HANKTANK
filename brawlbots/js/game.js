import { TurnPhase, PickupType } from './types.js';
import { PhysicsEngine } from './physics.js';
import { getBotById } from './bots.js';
import { getMapById } from './maps.js';

export class GameManager {
  constructor(canvas, onStateChange) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onStateChange = onStateChange;
    this.physics = new PhysicsEngine();

    // Virtual resolution (authentic 16:9 mobile arena layout)
    this.width = 1200;
    this.height = 720;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    this.phase = TurnPhase.LOBBY;
    this.turnTimer = 16.0;
    this.turnCount = 1;
    this.isAiOpponent = true;

    this.p1 = null;
    this.p2 = null;
    this.currentMap = null;

    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.itemPickups = [];

    // Aiming state for active player
    this.aimAngle = -Math.PI / 4;
    this.aimPower = 600;
    this.aimDragging = false;

    // Audio setup
    this.initAudio();

    // Sprite Cache
    this.sprites = {};
    this.loadSprites();
  }

  initAudio() {
    this.audioCtx = null;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    } catch (e) {
      // Audio not supported
    }
  }

  playSound(type) {
    if (!this.audioCtx) return;
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    const t = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    if (type === 'fire') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.18);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.2);
      osc.start(t);
      osc.stop(t + 0.2);
    } else if (type === 'explosion') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.4);
      gain.gain.setValueAtTime(0.4, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.45);
      osc.start(t);
      osc.stop(t + 0.45);
    } else if (type === 'pickup') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.setValueAtTime(660, t + 0.08);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.25);
      osc.start(t);
      osc.stop(t + 0.25);
    } else if (type === 'shield') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, t);
      osc.frequency.linearRampToValueAtTime(500, t + 0.3);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.3);
      osc.start(t);
      osc.stop(t + 0.3);
    }
  }

  loadSprites() {
    const list = [
      'assets/iap_game_tanks_xebes.webp',
      'assets/iap_game_tanks_dinobot.webp',
      'assets/iap_game_tanks_peacemaker.webp',
      'assets/iap_game_tanks_mjolnir.webp',
      'assets/iap_game_tanks_shinobi3.webp',
      'assets/iap_game_tanks_sentinel.webp',
      'assets/iap_game_tanks_riptide.webp',
      'assets/iap_badge_brawlbots.webp',
      'assets/iap_bubble_brawlbots.webp',
      'assets/iap_frame_brawlbots.webp'
    ];
    for (const src of list) {
      const img = new Image();
      img.src = src;
      this.sprites[src] = img;
    }
  }

  startMatch(p1BotId, p2BotId, mapId, isAi = true) {
    this.isAiOpponent = isAi;
    this.currentMap = JSON.parse(JSON.stringify(getMapById(mapId)));

    const bot1Data = getBotById(p1BotId);
    const bot2Data = getBotById(p2BotId);

    this.p1 = this.createPlayerEntity(1, bot1Data, this.currentMap.spawnPoints[0]);
    this.p2 = this.createPlayerEntity(2, bot2Data, this.currentMap.spawnPoints[1]);

    this.itemPickups = JSON.parse(JSON.stringify(this.currentMap.items || []));
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.turnCount = 1;

    this.startPlanningPhase();
  }

  createPlayerEntity(playerId, botData, spawn) {
    return {
      playerId,
      bot: botData,
      name: playerId === 1 ? 'Player 1' : (this.isAiOpponent ? 'AI Bot' : 'Player 2'),
      x: spawn.x,
      y: spawn.y,
      vx: 0,
      vy: 0,
      facing: spawn.facing,
      hp: botData.maxHp,
      maxHp: botData.maxHp,
      speed: botData.speed,
      jumpForce: botData.jumpForce,
      weight: botData.weight,
      isGrounded: false,
      isDead: false,
      isFrozen: false,
      hasShield: false,
      hasDynamite: false,
      moveInput: 0,
      jumpRequested: false,
      // Planned action for the simultaneous turn
      plannedAction: null
    };
  }

  startPlanningPhase() {
    this.phase = TurnPhase.PLANNING;
    this.turnTimer = 16.0;

    this.p1.plannedAction = null;
    this.p2.plannedAction = null;

    // Reset temporary statuses
    if (this.p1.isFrozen) this.p1.isFrozen = false;
    if (this.p2.isFrozen) this.p2.isFrozen = false;

    // If opponent is AI, pre-calculate their shot trajectory
    if (this.isAiOpponent && !this.p2.isDead) {
      this.calculateAiTurn();
    }

    if (this.onStateChange) this.onStateChange();
  }

  calculateAiTurn() {
    // Distance to player 1
    const dx = this.p1.x - this.p2.x;
    const dy = this.p1.y - this.p2.y;
    const dist = Math.abs(dx);

    // AI tactical movement: reposition if too close or trapped
    let moveDir = 0;
    if (dist < 220) {
      moveDir = dx > 0 ? -1 : 1;
    } else if (dist > 650) {
      moveDir = dx > 0 ? 1 : -1;
    }

    // AI Ballistics calculation
    const g = this.currentMap.gravity;
    const speed = this.p2.bot.weapon.projectileSpeed * (0.85 + Math.random() * 0.3);
    const angle = dx > 0 
      ? -Math.PI / 4 - (Math.random() * 0.15 - 0.07)
      : -3 * Math.PI / 4 + (Math.random() * 0.15 - 0.07);

    this.p2.plannedAction = {
      moveInput: moveDir,
      jump: Math.random() > 0.65,
      shot: {
        angle,
        power: Math.min(750, Math.max(400, dist * 1.1 + (Math.random() * 60 - 30)))
      }
    };
  }

  submitPlayerAction(playerId, action) {
    if (playerId === 1) {
      this.p1.plannedAction = action;
    } else {
      this.p2.plannedAction = action;
    }

    // Check if both ready or timer expired
    if (this.p1.plannedAction && this.p2.plannedAction) {
      this.startResolvingPhase();
    }
  }

  startResolvingPhase() {
    this.phase = TurnPhase.RESOLVING;

    // Fire Player 1 weapon
    if (this.p1.plannedAction && this.p1.plannedAction.shot && !this.p1.isFrozen) {
      this.fireWeapon(this.p1, this.p1.plannedAction.shot);
    }

    // Fire Player 2 weapon
    if (this.p2.plannedAction && this.p2.plannedAction.shot && !this.p2.isFrozen) {
      this.fireWeapon(this.p2, this.p2.plannedAction.shot);
    }

    if (this.onStateChange) this.onStateChange();
  }

  fireWeapon(shooter, shot) {
    this.playSound('fire');
    const weapon = shooter.bot.weapon;
    const baseAngle = shot.angle;
    const power = shot.power;
    const count = weapon.count || 1;

    for (let i = 0; i < count; i++) {
      const spreadOffset = (i - (count - 1) / 2) * (weapon.spread || 0);
      const finalAngle = baseAngle + spreadOffset;
      const vx = Math.cos(finalAngle) * power;
      const vy = Math.sin(finalAngle) * power;

      let dmg = weapon.damage;
      if (shooter.hasDynamite) {
        dmg = Math.round(dmg * 1.5);
        shooter.hasDynamite = false;
        this.addFloatingText(shooter.x, shooter.y - 40, '1.5x DYNAMITE!', '#ff5500');
      }

      this.projectiles.push({
        x: shooter.x + Math.cos(finalAngle) * 30,
        y: shooter.y - 10 + Math.sin(finalAngle) * 30,
        vx,
        vy,
        radius: 8,
        color: shooter.bot.color,
        damage: dmg,
        blastRadius: weapon.blastRadius,
        ownerId: shooter.playerId,
        type: weapon.type,
        bouncesLeft: weapon.type === 'MORTAR' ? 1 : 0
      });
    }
  }

  update(dt) {
    // 1. Turn Timer in Planning Phase
    if (this.phase === TurnPhase.PLANNING) {
      this.turnTimer -= dt;
      if (this.turnTimer <= 0) {
        this.turnTimer = 0;
        // Default player actions if not submitted
        if (!this.p1.plannedAction) {
          this.p1.plannedAction = { moveInput: 0, jump: false, shot: { angle: this.aimAngle, power: this.aimPower } };
        }
        if (!this.p2.plannedAction) {
          this.p2.plannedAction = { moveInput: 0, jump: false, shot: null };
        }
        this.startResolvingPhase();
      }
    }

    // 2. Update Bot Physics
    const g = this.currentMap ? this.currentMap.gravity : 920;
    const friction = this.currentMap ? this.currentMap.friction : 0.88;

    if (this.p1) this.physics.updateBot(this.p1, dt, g, friction, this.currentMap.platforms);
    if (this.p2) this.physics.updateBot(this.p2, dt, g, friction, this.currentMap.platforms);

    // 3. Check Item Pickups
    this.checkItemPickups(this.p1);
    this.checkItemPickups(this.p2);

    // 4. Update Projectiles in Resolving Phase
    if (this.phase === TurnPhase.RESOLVING) {
      const activeTargets = [this.p1, this.p2].filter(Boolean);

      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const proj = this.projectiles[i];
        const res = this.physics.updateProjectile(proj, dt, g, this.currentMap.platforms, activeTargets);

        if (res.hit) {
          this.detonateProjectile(proj, res.x, res.y);
          this.projectiles.splice(i, 1);
        }
      }

      // If all projectiles cleared and no explosions remain, end round
      if (this.projectiles.length === 0 && this.particles.length < 5) {
        this.endRound();
      }
    }

    // 5. Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // 6. Update Floating Texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 30 * dt;
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  checkItemPickups(bot) {
    if (!bot || bot.isDead) return;
    for (let i = this.itemPickups.length - 1; i >= 0; i--) {
      const item = this.itemPickups[i];
      const dist = Math.hypot(bot.x - item.x, bot.y - item.y);
      if (dist < 40) {
        this.playSound('pickup');
        this.applyItemEffect(bot, item.type);
        this.itemPickups.splice(i, 1);
      }
    }
  }

  applyItemEffect(bot, type) {
    if (type === PickupType.HEALTH) {
      bot.hp = Math.min(bot.maxHp, bot.hp + 30);
      this.addFloatingText(bot.x, bot.y - 30, '+30 HP', '#00ff66');
    } else if (type === PickupType.SHIELD) {
      bot.hasShield = true;
      this.playSound('shield');
      this.addFloatingText(bot.x, bot.y - 30, 'SHIELD ACTIVE', '#00f0ff');
    } else if (type === PickupType.DYNAMITE) {
      bot.hasDynamite = true;
      this.addFloatingText(bot.x, bot.y - 30, 'DYNAMITE READY', '#ffaa00');
    } else if (type === PickupType.CRYO) {
      bot.isFrozen = true;
      this.addFloatingText(bot.x, bot.y - 30, 'FROZEN 1 TURN', '#90e0ef');
    } else if (type === PickupType.LANDMINE) {
      bot.hp = Math.max(0, bot.hp - 30);
      this.detonateExplosion(bot.x, bot.y, 45);
      this.addFloatingText(bot.x, bot.y - 30, '-30 MINE!', '#ff0055');
    }
  }

  detonateProjectile(proj, x, y) {
    this.playSound('explosion');
    this.detonateExplosion(x, y, proj.blastRadius);

    // Apply area damage to tanks
    const targets = [this.p1, this.p2].filter(Boolean);
    for (const bot of targets) {
      if (bot.isDead) continue;
      const dist = Math.hypot(bot.x - x, bot.y - y);
      if (dist <= proj.blastRadius + 24) {
        let dmg = proj.damage;
        // Shield reduction
        if (bot.hasShield) {
          dmg = Math.round(dmg * 0.5);
          bot.hasShield = false;
          this.addFloatingText(bot.x, bot.y - 50, 'SHIELD BROKEN', '#00f0ff');
        }

        bot.hp = Math.max(0, bot.hp - dmg);
        this.addFloatingText(bot.x, bot.y - 30, `-${dmg}`, '#ff0055');

        // Knockback physics
        const force = 320 * (1 - dist / (proj.blastRadius + 24));
        const angle = Math.atan2(bot.y - y, bot.x - x);
        bot.vx += Math.cos(angle) * force;
        bot.vy += Math.sin(angle) * force - 80;

        if (bot.hp <= 0) {
          bot.isDead = true;
          this.detonateExplosion(bot.x, bot.y, 65);
          this.addFloatingText(bot.x, bot.y - 40, 'K.O.', '#ff0000');
        }
      }
    }

    if (this.onStateChange) this.onStateChange();
  }

  detonateExplosion(x, y, radius) {
    // Particle flash
    for (let i = 0; i < 28; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 220;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        color: ['#ff0055', '#ffaa00', '#ffea00', '#ffffff'][Math.floor(Math.random() * 4)],
        size: 3 + Math.random() * 6
      });
    }
  }

  addFloatingText(x, y, text, color) {
    this.floatingTexts.push({ x, y, text, color, life: 1.0 });
  }

  endRound() {
    this.phase = TurnPhase.ROUND_END;

    // Check Victory condition
    if (this.p1.isDead && this.p2.isDead) {
      this.triggerGameOver('DRAW', 'MUTUAL DESTRUCTION');
      return;
    } else if (this.p1.isDead) {
      this.triggerGameOver('DEFEAT', `${this.p2.name} WON THE ARENA`);
      return;
    } else if (this.p2.isDead) {
      this.triggerGameOver('VICTORY', `${this.p1.name} DOMINATED THE ARENA`);
      return;
    }

    // Respawn random map items periodically
    if (this.turnCount % 2 === 0 && this.itemPickups.length < 3) {
      const types = [PickupType.HEALTH, PickupType.SHIELD, PickupType.DYNAMITE];
      this.itemPickups.push({
        type: types[Math.floor(Math.random() * types.length)],
        x: 300 + Math.random() * 600,
        y: 350
      });
    }

    this.turnCount++;
    setTimeout(() => {
      this.startPlanningPhase();
    }, 1200);
  }

  triggerGameOver(title, subtitle) {
    this.phase = TurnPhase.GAME_OVER;
    const screen = document.getElementById('gameover-screen');
    const titleEl = document.getElementById('gameover-title');
    const subEl = document.getElementById('gameover-subtitle');
    if (screen && titleEl && subEl) {
      titleEl.textContent = title;
      subEl.textContent = subtitle;
      screen.classList.remove('hidden');
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Draw Map Background
    if (this.currentMap) {
      const grad = ctx.createLinearGradient(0, 0, 0, this.height);
      grad.addColorStop(0, this.currentMap.bgGradient[0]);
      grad.addColorStop(0.5, this.currentMap.bgGradient[1]);
      grad.addColorStop(1, this.currentMap.bgGradient[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);

      // Neon city reference art or grid
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < this.width; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Draw Platforms
      for (const plat of this.currentMap.platforms) {
        ctx.save();
        ctx.fillStyle = plat.color;
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

        // Neon edge border
        ctx.strokeStyle = plat.edgeColor || '#00f0ff';
        ctx.lineWidth = 3;
        ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);
        ctx.restore();
      }
    }

    // 3. Draw Item Pickups
    for (const item of this.itemPickups) {
      ctx.save();
      ctx.translate(item.x, item.y + Math.sin(Date.now() * 0.005) * 6);
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fillStyle = item.type === 'SHIELD' ? '#00f0ff' : item.type === 'DYNAMITE' ? '#ff5500' : '#00ff66';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#000000';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const icon = item.type === 'SHIELD' ? 'S' : item.type === 'DYNAMITE' ? 'D' : '+';
      ctx.fillText(icon, 0, 0);
      ctx.restore();
    }

    // 4. Draw Bots
    if (this.p1) this.renderBot(this.p1);
    if (this.p2) this.renderBot(this.p2);

    // 5. Draw Aim Trajectory in Planning Phase
    if (this.phase === TurnPhase.PLANNING && this.p1 && !this.p1.isFrozen) {
      const g = this.currentMap ? this.currentMap.gravity : 920;
      const pts = this.physics.calculateTrajectory(
        this.p1.x,
        this.p1.y - 10,
        Math.cos(this.aimAngle) * this.aimPower,
        Math.sin(this.aimAngle) * this.aimPower,
        g,
        this.currentMap.platforms,
        28
      );

      ctx.save();
      for (let i = 0; i < pts.length; i++) {
        ctx.beginPath();
        ctx.arc(pts[i].x, pts[i].y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? '#00f0ff' : 'rgba(0, 240, 255, 0.4)';
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Draw Projectiles
    for (const proj of this.projectiles) {
      // Trail
      if (proj.trail) {
        ctx.save();
        for (let j = 0; j < proj.trail.length; j++) {
          const pt = proj.trail[j];
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, (j / proj.trail.length) * 4, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 120, 0, 0.5)';
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
      ctx.fillStyle = proj.color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // 7. Draw Particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8. Draw Floating Texts
    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life * 1.5);
      ctx.font = 'bold 18px sans-serif';
      ctx.fillStyle = ft.color;
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  renderBot(bot) {
    if (bot.isDead) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(bot.x, bot.y);

    // Flip if facing left
    if (bot.facing < 0) {
      ctx.scale(-1, 1);
    }

    // Shield forcefield bubble (as seen in the live capture!)
    if (bot.hasShield) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -6, 38, 28, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.22)';
      ctx.fill();
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.restore();
    }

    // Render Bot sprite or fallback tank chassis
    const sprite = this.sprites[bot.bot.icon];
    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      ctx.drawImage(sprite, -32, -32, 64, 64);
    } else {
      // Procedural armored bot rendering
      ctx.fillStyle = bot.bot.color;
      ctx.fillRect(-22, -14, 44, 24);
      // Treads
      ctx.fillStyle = '#111625';
      ctx.fillRect(-26, 6, 52, 10);
      // Turret
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -8, 12, 0, Math.PI * 2);
      ctx.fill();
      // Barrel
      ctx.fillStyle = bot.bot.color;
      ctx.fillRect(4, -12, 22, 8);
    }

    // Restore coordinate system for overhead UI
    ctx.restore();

    // Overhead Name & Health Bar
    ctx.save();
    ctx.translate(bot.x, bot.y - 42);
    // Name
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${bot.name} (${bot.hp})`, 0, -4);

    // Mini HP bar
    const barW = 54;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(-barW / 2, 0, barW, 6);
    const hpPct = Math.max(0, bot.hp / bot.maxHp);
    ctx.fillStyle = bot.playerId === 1 ? '#00ff66' : '#ff0055';
    ctx.fillRect(-barW / 2, 0, barW * hpPct, 6);
    ctx.restore();
  }
}
