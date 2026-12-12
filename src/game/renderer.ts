import { Fighter } from './Fighter';
import { Particle, FloatingText, Petal } from '../types/game';

export class GameRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;
  private windTime: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get 2D context');
    this.ctx = context;
    this.width = canvas.width;
    this.height = canvas.height;
  }

  render(
    player: Fighter,
    boss: Fighter,
    particles: Particle[],
    petals: Petal[],
    floatingTexts: FloatingText[],
    screenShake: number,
    isPhase2: boolean,
    perilousActive: boolean
  ) {
    const ctx = this.ctx;
    this.windTime += 0.04;

    ctx.save();

    // 1. Camera screen shake
    if (screenShake > 0) {
      const shakeX = (Math.random() - 0.5) * screenShake * 1.5;
      const shakeY = (Math.random() - 0.5) * screenShake * 1.5;
      ctx.translate(shakeX, shakeY);
    }

    // 2. Background: Night sky & Moonlit mountain ridge
    this.drawBackground(isPhase2);

    // 3. Moon & Clouds
    this.drawMoonAndClouds(isPhase2);

    // 4. Back layer of Silvergrass
    this.drawReeds(ctx, 420, 48, '#181210', 0.8);

    // 5. Fighters (Player & Boss)
    this.drawShadow(player);
    this.drawShadow(boss);

    this.drawFighter(boss, isPhase2);
    this.drawFighter(player, false);

    // 6. Foreground reeds with wind swaying
    this.drawReeds(ctx, 455, 62, '#0c0808', 1.2);
    this.drawReeds(ctx, 490, 75, '#050303', 1.5);

    // 7. Sakura Petals
    this.drawPetals(petals);

    // 8. Particles (Sparks, Blood, Dust)
    this.drawParticles(particles);

    // 9. Floating Combat Texts
    this.drawFloatingTexts(floatingTexts);

    // 10. Perilous indicator aura on boss if active
    if (perilousActive && boss.state === 'thrust') {
      this.drawPerilousAura(boss);
    }

    ctx.restore();
  }

  private drawBackground(isPhase2: boolean) {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    if (isPhase2) {
      // Crimson dusk / blood battle atmosphere
      grad.addColorStop(0, '#1a0707');
      grad.addColorStop(0.5, '#2e0f0f');
      grad.addColorStop(0.8, '#170b0c');
      grad.addColorStop(1, '#080404');
    } else {
      // Midnight moonlight
      grad.addColorStop(0, '#0c0e17');
      grad.addColorStop(0.4, '#1b1419');
      grad.addColorStop(0.75, '#1e1112');
      grad.addColorStop(1, '#090606');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Distant mountain silhouette
    ctx.beginPath();
    ctx.moveTo(0, 360);
    ctx.lineTo(160, 320);
    ctx.lineTo(340, 350);
    ctx.lineTo(520, 305);
    ctx.lineTo(720, 345);
    ctx.lineTo(960, 310);
    ctx.lineTo(960, 540);
    ctx.lineTo(0, 540);
    ctx.closePath();
    ctx.fillStyle = isPhase2 ? '#1a0c0e' : '#100f1a';
    ctx.fill();
  }

  private drawMoonAndClouds(isPhase2: boolean) {
    const ctx = this.ctx;
    const moonX = 520;
    const moonY = 150;
    const moonRadius = 88;

    // Moon outer glow
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 40, moonX, moonY, 220);
    if (isPhase2) {
      moonGlow.addColorStop(0, 'rgba(255, 90, 40, 0.45)');
      moonGlow.addColorStop(0.5, 'rgba(180, 20, 10, 0.2)');
      moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      moonGlow.addColorStop(0, 'rgba(255, 235, 190, 0.35)');
      moonGlow.addColorStop(0.6, 'rgba(200, 140, 80, 0.15)');
      moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 220, 0, Math.PI * 2);
    ctx.fill();

    // Moon body
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
    ctx.fillStyle = isPhase2 ? '#ffe0c8' : '#fff5df';
    ctx.shadowColor = isPhase2 ? '#ff3300' : '#ffa54f';
    ctx.shadowBlur = 45;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Drifting clouds
    ctx.fillStyle = isPhase2 ? 'rgba(40, 15, 18, 0.55)' : 'rgba(25, 20, 35, 0.45)';
    this.drawCloud(ctx, (this.windTime * 15) % (this.width + 200) - 100, 130, 220, 35);
    this.drawCloud(ctx, ((this.windTime * 10) + 380) % (this.width + 200) - 100, 185, 280, 40);
  }

  private drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawReeds(ctx: CanvasRenderingContext2D, baseY: number, reedCount: number, color: string, speedMult: number) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;

    const spacing = this.width / reedCount;
    for (let i = 0; i < reedCount; i++) {
      const x = i * spacing + (i % 3) * 6;
      const reedHeight = 65 + (Math.sin(i * 1.7) * 22);
      const sway = Math.sin(this.windTime * speedMult + i * 0.4) * (14 * speedMult);

      ctx.beginPath();
      ctx.moveTo(x, baseY + 90);
      ctx.quadraticCurveTo(x + sway * 0.4, baseY + 40, x + sway, baseY + 90 - reedHeight);
      ctx.stroke();

      // Reed plume flower at the tip
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x + sway, baseY + 90 - reedHeight, 3.5, 9, sway * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawShadow(f: Fighter) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(f.x, f.y + 4, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawFighter(f: Fighter, isPhase2: boolean) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(f.x, f.y);

    const dir = f.target ? (f.target.x >= f.x ? 1 : -1) : f.facing;

    // After-image motion trail for dash or heavy attack
    if (f.trailPositions.length > 0) {
      for (const trail of f.trailPositions) {
        ctx.save();
        ctx.translate(trail.x - f.x, trail.y - f.y);
        ctx.globalAlpha = trail.alpha * 0.35;
        ctx.fillStyle = f.isBoss ? '#701010' : '#9c6b30';
        ctx.fillRect(-15, -75, 30, 75);
        ctx.restore();
      }
    }

    // Phase 2 Boss flaming aura
    if (f.isBoss && isPhase2 && f.state !== 'dead') {
      ctx.shadowColor = '#ff2b00';
      ctx.shadowBlur = 18;
    }

    // 1. Lower Body / Legs / Hakama
    ctx.fillStyle = f.isBoss ? (isPhase2 ? '#3b1616' : '#261b1b') : '#36281e';
    if (f.state === 'dash') {
      // Dashing forward or backward
      ctx.fillRect(-18, -35, 14, 35);
      ctx.fillRect(4, -30, 14, 30);
    } else if (f.state === 'stomp') {
      // Stomping pose (one leg pinned hard to ground)
      ctx.fillRect(-14, -40, 14, 40);
      ctx.fillRect(8, -25, 16, 25);
    } else {
      ctx.fillRect(-16, -38, 14, 38);
      ctx.fillRect(2, -38, 14, 38);
    }

    // 2. Torso & Kimono / Armor
    ctx.fillStyle = f.color;
    ctx.fillRect(-16, -72, 32, 38);

    // Sash / Belt (Obi)
    ctx.fillStyle = f.isBoss ? '#c4974f' : '#8c261e';
    ctx.fillRect(-17, -42, 34, 6);

    // Player's long teal scarf and iron gauntlet, or the boss's battle sash
    if (!f.isBoss) {
      const scarfWind = Math.sin(this.windTime * 3) * 6;
      ctx.fillStyle = '#2f8f8a';
      ctx.beginPath();
      ctx.moveTo(-dir * 8, -72);
      ctx.quadraticCurveTo(-dir * 30 + scarfWind, -70, -dir * 46 + scarfWind, -60);
      ctx.lineTo(-dir * 44 + scarfWind, -54);
      ctx.quadraticCurveTo(-dir * 26, -60, -dir * 6, -64);
      ctx.closePath();
      ctx.fill();

      // Iron gauntlet on the forearm
      ctx.fillStyle = '#6b7280';
      ctx.fillRect(dir * 9, -58, 7, 12);
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(dir * 9, -58, 7, 3);
    } else if (f.isBoss && isPhase2) {
      // Boss battle sash
      ctx.fillStyle = '#8a1f1f';
      ctx.fillRect(-18, -74, 36, 10);
    }

    // 3. Head & Hair / Kasa Straw Hat
    ctx.fillStyle = '#e8d2ba';
    ctx.beginPath();
    ctx.arc(0, -80, 11, 0, Math.PI * 2);
    ctx.fill();

    if (f.isBoss) {
      // Boss Straw Kasa Hat or White Hair
      if (isPhase2) {
        // Long flowing silver hair
        ctx.fillStyle = '#e0e0e0';
        ctx.beginPath();
        ctx.arc(0, -84, 12, Math.PI, 0);
        ctx.lineTo(-dir * 22, -65);
        ctx.lineTo(-dir * 12, -75);
        ctx.fill();
      } else {
        // Traditional wide samurai Kasa straw hat
        ctx.fillStyle = '#3a2e26';
        ctx.beginPath();
        ctx.moveTo(-28, -82);
        ctx.lineTo(0, -96);
        ctx.lineTo(28, -82);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#5a4638';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else {
      // Grey hood with a pointed peak, face visible underneath
      ctx.fillStyle = '#4b5563';
      ctx.beginPath();
      ctx.moveTo(-13, -76);
      ctx.quadraticCurveTo(-14, -94, dir * 4, -98);
      ctx.quadraticCurveTo(14, -92, 13, -76);
      ctx.lineTo(9, -78);
      ctx.quadraticCurveTo(0, -90, -9, -78);
      ctx.closePath();
      ctx.fill();
      // Small falcon-feather pin
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(-dir * 10, -92, 3, 8);
    }

    // 4. Weapons & Stance Positional Rendering
    this.drawKatana(ctx, f, dir, isPhase2);

    // 5. Stunned / Posture Break Indicator (red finisher dot)
    if (f.state === 'stunned') {
      const pulse = 1 + Math.sin(this.windTime * 12) * 0.25;
      ctx.fillStyle = '#ff1100';
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(0, -45, 9 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Outer crimson ring
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -45, 14 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // 6. Healing Gourd animation
    if (f.state === 'heal') {
      ctx.fillStyle = '#2bb384';
      ctx.shadowColor = '#4eedb7';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(dir * 14, -85, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }

  private drawKatana(ctx: CanvasRenderingContext2D, f: Fighter, dir: number, isPhase2: boolean) {
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';

    if (f.state === 'attack') {
      // Dynamic slash arc trail
      const progress = 1 - (f.stateTimer / 18);
      ctx.strokeStyle = isPhase2 && f.isBoss ? '#ff4d1a' : '#ffffff';
      ctx.shadowColor = isPhase2 && f.isBoss ? '#ff1100' : '#ffe180';
      ctx.shadowBlur = 12;

      ctx.beginPath();
      if (f.comboStep === 1) {
        // Slash 1: Downward overhead cleave
        ctx.moveTo(0, -80);
        ctx.quadraticCurveTo(dir * 30, -70, dir * 65, -30);
      } else if (f.comboStep === 2) {
        // Slash 2: Upward sweeping cross
        ctx.moveTo(-dir * 10, -25);
        ctx.quadraticCurveTo(dir * 25, -45, dir * 65, -75);
      } else {
        // Slash 3: Heavy horizontal cleave
        ctx.moveTo(-dir * 20, -50);
        ctx.lineTo(dir * 72, -48);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Draw sword trail arc
      ctx.fillStyle = isPhase2 && f.isBoss ? 'rgba(255, 60, 20, 0.3)' : 'rgba(255, 240, 200, 0.35)';
      ctx.beginPath();
      ctx.arc(0, -50, 68, (dir === 1 ? -0.4 : 2.7), (dir === 1 ? 0.6 : 3.6), dir === -1);
      ctx.stroke();

    } else if (f.state === 'deflect') {
      // Crisp deflect parry pose: Blade held vertically in front of body, sparks ready
      ctx.strokeStyle = '#fff8e7';
      ctx.shadowColor = '#ffbb33';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.moveTo(dir * 14, -85);
      ctx.lineTo(dir * 18, -25);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Crossguard (Tsuba)
      ctx.fillStyle = '#c4974f';
      ctx.fillRect(dir * 13, -35, 8, 4);

    } else if (f.state === 'guard') {
      // Steady defensive block
      ctx.strokeStyle = '#d9d9d9';
      ctx.beginPath();
      ctx.moveTo(dir * 12, -75);
      ctx.lineTo(dir * 15, -20);
      ctx.stroke();

    } else if (f.state === 'thrust') {
      // Perilous thrust stance: lunging straight forward with red blade tip!
      ctx.strokeStyle = '#ff3700';
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(-dir * 10, -48);
      ctx.lineTo(dir * 85, -48);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Piercing flash at tip
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(dir * 85, -48, 4, 0, Math.PI * 2);
      ctx.fill();

    } else if (f.state === 'stomp') {
      // Player is stepping on top of enemy's blade!
      ctx.strokeStyle = '#ffe680';
      ctx.shadowColor = '#ff8800';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.moveTo(-dir * 25, 0);
      ctx.lineTo(dir * 50, 0);
      ctx.stroke();
      ctx.shadowBlur = 0;

    } else {
      // Idle / ready stance: katana resting at waist or gripped ready
      ctx.strokeStyle = '#e0d8cc';
      ctx.beginPath();
      ctx.moveTo(-dir * 6, -42);
      ctx.lineTo(-dir * 32, -18);
      ctx.stroke();

      // Katana hilt (Tsuka)
      ctx.strokeStyle = '#382b24';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-dir * 6, -42);
      ctx.lineTo(dir * 6, -50);
      ctx.stroke();
    }
  }

  private drawPerilousAura(boss: Fighter) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 0, 0, 0.15)';
    ctx.beginPath();
    ctx.arc(boss.x, boss.y - 45, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawPetals(petals: Petal[]) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(255, 182, 193, 0.75)';
    for (const p of petals) {
      p.x += p.speedX;
      p.y += p.speedY;
      p.angle += p.angleSpeed;
      if (p.x > this.width + 20) p.x = -20;
      if (p.y > this.height + 20) p.y = -20;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.5, p.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawParticles(particles: Particle[]) {
    const ctx = this.ctx;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.gravity) p.vy += p.gravity;
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.color.includes('#fff') || p.color.includes('#ff') ? 8 : 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawFloatingTexts(floatingTexts: FloatingText[]) {
    const ctx = this.ctx;
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy;
      ft.life -= ft.decay;

      if (ft.life <= 0) {
        floatingTexts.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.font = `900 ${ft.size}px "Noto Serif TC", "Cinzel", serif`;
      ctx.fillStyle = ft.color;
      ctx.shadowColor = ft.color;
      ctx.shadowBlur = 10;
      ctx.globalAlpha = Math.max(0, ft.life);
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }
}
