/**
 * Brawlbots 2D Ballistic Physics Engine
 * Grounded in Sonic engine analysis.
 */

export class PhysicsEngine {
  constructor() {
    this.fixedDelta = 1 / 60;
  }

  /**
   * Calculates ballistic trajectory points for aim preview.
   */
  calculateTrajectory(startX, startY, velocityX, velocityY, gravity, platforms, steps = 40) {
    const points = [];
    let curX = startX;
    let curY = startY;
    let curVx = velocityX;
    let curVy = velocityY;
    const dt = 0.04;

    for (let i = 0; i < steps; i++) {
      points.push({ x: curX, y: curY });

      curX += curVx * dt;
      curVy += gravity * dt;
      curY += curVy * dt;

      // Stop trajectory if it hits a platform
      let hit = false;
      for (const plat of platforms) {
        if (
          curX >= plat.x &&
          curX <= plat.x + plat.width &&
          curY >= plat.y &&
          curY <= plat.y + plat.height
        ) {
          hit = true;
          points.push({ x: curX, y: curY });
          break;
        }
      }
      if (hit) break;
    }

    return points;
  }

  /**
   * Updates an active bot's position, applying gravity, friction, and platform collisions.
   */
  updateBot(bot, dt, gravity, friction, platforms) {
    if (bot.isDead) return;

    // Apply gravity
    bot.vy += gravity * bot.weight * dt;

    // Apply movement input
    if (bot.moveInput !== 0 && !bot.isFrozen) {
      bot.vx = bot.moveInput * bot.speed;
      bot.facing = bot.moveInput > 0 ? 1 : -1;
    } else {
      bot.vx *= Math.pow(friction, dt * 60);
    }

    // Apply Jump
    if (bot.jumpRequested && bot.isGrounded && !bot.isFrozen) {
      bot.vy = -bot.jumpForce;
      bot.isGrounded = false;
      bot.jumpRequested = false;
    }

    // Tentative new position
    const nextX = bot.x + bot.vx * dt;
    const nextY = bot.y + bot.vy * dt;

    // Arena boundary clamp (X)
    bot.x = Math.max(20, Math.min(1140, nextX));

    // Platform collision resolution (Y)
    bot.isGrounded = false;
    const botWidth = 44;
    const botHeight = 36;
    const botBottom = nextY + botHeight / 2;

    for (const plat of platforms) {
      // Check if bot bottom touches platform top while falling
      if (
        bot.x + botWidth / 2 > plat.x &&
        bot.x - botWidth / 2 < plat.x + plat.width
      ) {
        if (bot.y + botHeight / 2 <= plat.y + 12 && botBottom >= plat.y) {
          bot.y = plat.y - botHeight / 2;
          bot.vy = 0;
          bot.isGrounded = true;
          break;
        }
      }
    }

    if (!bot.isGrounded) {
      bot.y = nextY;
    }

    // Reset jump flag if not used
    bot.jumpRequested = false;

    // Pit fall check (re-spawn with damage if falls into bottom abyss)
    if (bot.y > 750) {
      bot.hp = Math.max(0, bot.hp - 35);
      bot.x = 600;
      bot.y = 200;
      bot.vx = 0;
      bot.vy = 0;
    }
  }

  /**
   * Updates projectile movement and checks for collisions.
   */
  updateProjectile(proj, dt, gravity, platforms, targets) {
    proj.vy += gravity * dt;
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;

    // Trail particle update
    if (!proj.trail) proj.trail = [];
    proj.trail.push({ x: proj.x, y: proj.y, age: 0 });
    if (proj.trail.length > 12) proj.trail.shift();

    // 1. Check target tank hits
    for (const target of targets) {
      if (target.isDead || target.id === proj.ownerId) continue;

      const dx = proj.x - target.x;
      const dy = proj.y - target.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Hit tank (radius ~ 30px)
      if (dist < 32) {
        return { hit: true, type: 'TANK', target, x: proj.x, y: proj.y };
      }
    }

    // 2. Check platform hits
    for (const plat of platforms) {
      if (
        proj.x >= plat.x &&
        proj.x <= plat.x + plat.width &&
        proj.y >= plat.y &&
        proj.y <= plat.y + plat.height
      ) {
        // Handle bouncing shells (e.g., Nano mortar)
        if (proj.bouncesLeft && proj.bouncesLeft > 0) {
          proj.bouncesLeft--;
          proj.vy = -proj.vy * 0.65;
          proj.vx *= 0.8;
          proj.y = plat.y - 2;
          return { hit: false };
        }
        return { hit: true, type: 'PLATFORM', platform: plat, x: proj.x, y: proj.y };
      }
    }

    // 3. Out of bounds
    if (proj.y > 800 || proj.x < -100 || proj.x > 1300) {
      return { hit: true, type: 'VOID', x: proj.x, y: proj.y };
    }

    return { hit: false };
  }
}
