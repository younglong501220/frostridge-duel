import { Fighter } from './Fighter';
import { GameRenderer } from './renderer';
import { sound } from '../audio/soundEngine';
import { BattleStats, FloatingText, GameMode, Particle, Petal } from '../types/game';

export interface GameEngineCallbacks {
  onUpdateHUD: () => void;
  onPerilousChange: (active: boolean) => void;
  onCinematic: (type: 'deathblow' | 'tears' | 'death' | null, text: string) => void;
  onGameEnd: (won: boolean, stats: BattleStats) => void;
  onStreakUpdate: (streak: number) => void;
}

export class GameEngine {
  public player: Fighter;
  public boss: Fighter;
  private renderer: GameRenderer;
  private callbacks: GameEngineCallbacks;

  public mode: GameMode = 'boss';
  public isRunning: boolean = false;
  public isPaused: boolean = false;
  public isPhase2: boolean = false;

  private particles: Particle[] = [];
  private petals: Petal[] = [];
  private floatingTexts: FloatingText[] = [];
  private nextTextId: number = 1;

  public screenShake: number = 0;
  private bossAiTimer: number = 0;
  private bossComboCount: number = 0;
  public isPerilousThrust: boolean = false;
  private perilousTimer: number = 0;

  // Battle statistics
  public stats: BattleStats = {
    durationSeconds: 0,
    deflects: 0,
    blocks: 0,
    hitsDealt: 0,
    hitsTaken: 0,
    mikiriCount: 0,
    deathblows: 0,
    maxDeflectStreak: 0,
    currentDeflectStreak: 0,
    gourdUsesLeft: 3,
    maxGourdUses: 3,
  };

  private gameStartTime: number = 0;
  private animationFrameId: number | null = null;
  private isProcessingDeathblow: boolean = false;

  constructor(canvas: HTMLCanvasElement, callbacks: GameEngineCallbacks) {
    this.renderer = new GameRenderer(canvas);
    this.callbacks = callbacks;

    this.player = new Fighter(280, false, 100, 100, 1);
    this.boss = new Fighter(660, true, 200, 100, 2);

    this.player.target = this.boss;
    this.boss.target = this.player;

    this.initPetals(canvas.width, canvas.height);
  }

  private initPetals(w: number, h: number) {
    this.petals = [];
    for (let i = 0; i < 48; i++) {
      this.petals.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 3.5 + 2.5,
        speedX: Math.random() * 1.8 + 1.2,
        speedY: Math.random() * 1.2 + 0.4,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: (Math.random() - 0.5) * 0.04,
      });
    }
  }

  public start(mode: GameMode = 'boss') {
    this.mode = mode;
    this.isRunning = true;
    this.isPaused = false;
    this.isPhase2 = false;
    this.isProcessingDeathblow = false;
    this.gameStartTime = Date.now();

    sound.init();

    // Setup fighters depending on mode
    const bossHp = mode === 'practice' ? 300 : mode === 'charmless' ? 240 : 200;
    const bossPosture = mode === 'practice' ? 120 : mode === 'charmless' ? 120 : 100;
    const bossLives = mode === 'practice' ? 3 : 2;

    this.player = new Fighter(280, false, 100, 100, 1);
    this.player.gourds = mode === 'charmless' ? 2 : 3;
    this.player.maxGourds = this.player.gourds;

    this.boss = new Fighter(660, true, bossHp, bossPosture, bossLives);
    this.player.target = this.boss;
    this.boss.target = this.player;

    this.particles = [];
    this.floatingTexts = [];
    this.screenShake = 0;
    this.bossAiTimer = 0;
    this.bossComboCount = 0;
    this.isPerilousThrust = false;
    this.perilousTimer = 0;

    this.stats = {
      durationSeconds: 0,
      deflects: 0,
      blocks: 0,
      hitsDealt: 0,
      hitsTaken: 0,
      mikiriCount: 0,
      deathblows: 0,
      maxDeflectStreak: 0,
      currentDeflectStreak: 0,
      gourdUsesLeft: this.player.gourds,
      maxGourdUses: this.player.gourds,
    };

    this.callbacks.onPerilousChange(false);
    this.callbacks.onCinematic(null, '');
    this.callbacks.onUpdateHUD();

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.loop();
  }

  public stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  // --- Player Action Handlers ---
  public handleAttack() {
    if (!this.isRunning || this.isPaused || this.isProcessingDeathblow) return;

    // Check if boss is stunned and within deathblow distance!
    if (this.boss.state === 'stunned' && Math.abs(this.player.x - this.boss.x) < 145) {
      this.executeDeathblow();
      return;
    }

    this.player.attack();
  }

  public handleGuard() {
    if (!this.isRunning || this.isPaused || this.isProcessingDeathblow) return;
    this.player.guard();
  }

  public handleReleaseGuard() {
    if (!this.isRunning || this.isPaused) return;
    this.player.releaseGuard();
  }

  public handleDash(dir: number) {
    if (!this.isRunning || this.isPaused || this.isProcessingDeathblow) return;
    this.player.dash(dir);
  }

  public handleMikiri() {
    if (!this.isRunning || this.isPaused || this.isProcessingDeathblow) return;

    const dist = Math.abs(this.player.x - this.boss.x);
    // Mikiri Counter check: Boss must be in perilous thrust state
    if (this.boss.state === 'thrust' && dist < 175) {
      // Successful Mikiri Stomp!
      this.stats.mikiriCount++;
      this.stats.currentDeflectStreak++;
      if (this.stats.currentDeflectStreak > this.stats.maxDeflectStreak) {
        this.stats.maxDeflectStreak = this.stats.currentDeflectStreak;
      }
      this.callbacks.onStreakUpdate(this.stats.currentDeflectStreak);

      this.player.state = 'mikiri';
      this.player.stateTimer = 24;
      this.boss.state = 'stunned';
      this.boss.stateTimer = 110;
      this.boss.posture = Math.min(this.boss.maxPosture, this.boss.posture + 48);

      sound.playMikiri();
      this.screenShake = 16;
      this.addSpark(this.boss.x, this.boss.y - 12, 45, '#ff4500');
      this.addSpark(this.boss.x, this.boss.y - 12, 25, '#ffe680');

      this.addFloatingText(this.boss.x, this.boss.y - 80, '識破 MIKIRI!', '#ff4500', 22);

      this.callbacks.onPerilousChange(false);
      this.isPerilousThrust = false;

      if (this.boss.posture >= this.boss.maxPosture) {
        this.triggerStun(this.boss);
      }
    } else {
      // Forward dash fallback
      const dir = this.player.target ? (this.player.target.x > this.player.x ? 1 : -1) : 1;
      this.player.dash(dir);
    }
  }

  public handleHeal() {
    if (!this.isRunning || this.isPaused || this.isProcessingDeathblow) return;
    if (this.player.heal()) {
      this.stats.gourdUsesLeft = this.player.gourds;
      this.addFloatingText(this.player.x, this.player.y - 85, '+60% 體力恢復', '#2bb384', 18);
      this.addSpark(this.player.x, this.player.y - 45, 20, '#5effc5');
    }
  }

  // --- Boss AI & Decision Logic ---
  private updateBossAI() {
    if (this.boss.state === 'stunned' || this.boss.state === 'dead' || this.isProcessingDeathblow) return;

    this.bossAiTimer++;
    const dist = Math.abs(this.boss.x - this.player.x);

    // Keep combat engagement distance
    if (this.boss.state === 'idle') {
      if (dist > 150) {
        this.boss.x += (this.player.x > this.boss.x ? 1 : -1) * (this.isPhase2 ? 2.8 : 2.2);
      } else if (dist < 85) {
        this.boss.x += (this.player.x > this.boss.x ? -1 : 1) * 1.8;
      }
    }

    // AI decision interval
    const decisionInterval = this.isPhase2 ? 32 : (this.mode === 'practice' ? 55 : 42);

    if (this.bossAiTimer > decisionInterval && this.boss.state === 'idle') {
      this.bossAiTimer = 0;
      const rand = Math.random();

      if (dist < 170) {
        if (rand < (this.isPhase2 ? 0.48 : 0.42)) {
          // Slash Attack Combo
          this.boss.attack();
          this.bossComboCount++;
        } else if (rand < 0.65) {
          // Defensive deflect guard anticipation
          this.boss.state = 'deflect';
          this.boss.stateTimer = 16;
        } else if (rand < (this.isPhase2 ? 0.88 : 0.82)) {
          // Perilous Thrust Attack
          this.triggerPerilousThrust();
        } else {
          // Tactical dash repositioning
          const dashDir = (Math.random() > 0.4) ? (this.player.x > this.boss.x ? -1 : 1) : (this.player.x > this.boss.x ? 1 : -1);
          this.boss.dash(dashDir);
        }
      } else {
        // Close the gap aggressively
        this.boss.dash(this.player.x > this.boss.x ? 1 : -1);
      }
    }

    // Handle Perilous Thrust warning indicator decay
    if (this.isPerilousThrust) {
      this.perilousTimer--;
      if (this.perilousTimer <= 0) {
        this.isPerilousThrust = false;
        this.callbacks.onPerilousChange(false);
      }
    }
  }

  private triggerPerilousThrust() {
    this.boss.state = 'thrust';
    this.boss.stateTimer = this.isPhase2 ? 40 : 46;
    this.isPerilousThrust = true;
    this.perilousTimer = 44;

    sound.playPerilous();
    this.callbacks.onPerilousChange(true);
  }

  // --- Combat Hit Collisions ---
  private handleCombatCollisions() {
    const dist = Math.abs(this.player.x - this.boss.x);
    const isCharmless = this.mode === 'charmless';

    // 1. Player Attack hit frame (frame 12 of 18)
    if (this.player.state === 'attack' && this.player.stateTimer === 12 && dist < 130) {
      const dmg = 15;
      const postureDmg = 18;
      const result = this.boss.takeDamage(dmg, postureDmg, false, false);

      const contactX = (this.player.x + this.boss.x) / 2;
      const contactY = this.boss.y - 45;

      if (result.outcome === 'deflect') {
        this.addSpark(contactX, contactY, 26, '#ffe57f');
        this.screenShake = 6;
      } else if (result.outcome === 'block') {
        this.addSpark(contactX, contactY, 12, '#cccccc');
      } else {
        this.stats.hitsDealt++;
        this.addBlood(this.boss.x, contactY, 22);
        this.screenShake = 9;
        this.addFloatingText(this.boss.x, contactY - 30, `-${dmg}`, '#ff3b30', 18);
      }

      if (this.boss.posture >= this.boss.maxPosture || this.boss.hp <= 0) {
        this.triggerStun(this.boss);
      }
    }

    // 2. Boss Normal Attack hit frame (frame 10 of 18)
    if (this.boss.state === 'attack' && this.boss.stateTimer === 10 && dist < 130) {
      const dmg = this.isPhase2 ? 24 : 18;
      const postureDmg = this.isPhase2 ? 26 : 20;

      const result = this.player.takeDamage(dmg, postureDmg, false, isCharmless);
      const contactX = (this.player.x + this.boss.x) / 2;
      const contactY = this.player.y - 45;

      if (result.outcome === 'deflect') {
        this.stats.deflects++;
        this.stats.currentDeflectStreak++;
        if (this.stats.currentDeflectStreak > this.stats.maxDeflectStreak) {
          this.stats.maxDeflectStreak = this.stats.currentDeflectStreak;
        }
        this.callbacks.onStreakUpdate(this.stats.currentDeflectStreak);

        this.addSpark(contactX, contactY, 32, '#ffea75');
        this.screenShake = 7;
        this.addFloatingText(this.player.x, contactY - 35, '彈刀 DEFLECT!', '#ffea75', 18);

      } else if (result.outcome === 'block') {
        this.stats.blocks++;
        this.stats.currentDeflectStreak = 0;
        this.callbacks.onStreakUpdate(0);

        this.addSpark(contactX, contactY, 12, '#bbbbbb');
        if (result.damageDone > 0) {
          this.addFloatingText(this.player.x, contactY - 35, `貫穿 -${result.damageDone}`, '#ff8888', 15);
        }

      } else {
        this.stats.hitsTaken++;
        this.stats.currentDeflectStreak = 0;
        this.callbacks.onStreakUpdate(0);

        this.addBlood(this.player.x, contactY, 24);
        this.screenShake = 12;
        this.addFloatingText(this.player.x, contactY - 35, `-${dmg}`, '#ff2a2a', 20);
      }

      if (this.player.posture >= this.player.maxPosture) {
        this.triggerStun(this.player);
      }
      if (this.player.hp <= 0) {
        this.endGame(false);
      }
    }

    // 3. Boss Perilous Thrust hit frame (frame 10 of 46)
    if (this.boss.state === 'thrust' && this.boss.stateTimer === 10 && dist < 170) {
      const dmg = this.isPhase2 ? 45 : 36;
      const postureDmg = 45;

      const result = this.player.takeDamage(dmg, postureDmg, true, isCharmless);
      const contactX = (this.player.x + this.boss.x) / 2;
      const contactY = this.player.y - 45;

      if (result.outcome === 'deflect') {
        // Frame-perfect deflect of a thrust
        this.stats.deflects++;
        this.stats.currentDeflectStreak++;
        this.callbacks.onStreakUpdate(this.stats.currentDeflectStreak);
        this.addSpark(contactX, contactY, 40, '#ffffff');
        this.screenShake = 10;
        this.addFloatingText(this.player.x, contactY - 35, '完美彈刀!', '#ffffff', 20);
      } else {
        // Pierces guard!
        this.stats.hitsTaken++;
        this.stats.currentDeflectStreak = 0;
        this.callbacks.onStreakUpdate(0);

        this.addBlood(this.player.x, contactY, 35);
        this.screenShake = 18;
        this.addFloatingText(this.player.x, contactY - 35, `突刺重創 -${dmg}`, '#ff0000', 24);
      }

      if (this.player.posture >= this.player.maxPosture) {
        this.triggerStun(this.player);
      }
      if (this.player.hp <= 0) {
        this.endGame(false);
      }
    }
  }

  private triggerStun(target: Fighter) {
    target.state = 'stunned';
    target.stateTimer = 190; // ~3.1 seconds posture broken execution window
    sound.playPostureBreak();
    this.screenShake = 14;

    const name = target.isBoss ? '敵方' : '玩家';
    this.addFloatingText(target.x, target.y - 90, `${name}體幹崩潰!`, '#ff2200', 24);
  }

  public executeDeathblow() {
    if (this.isProcessingDeathblow || this.boss.state !== 'stunned') return;

    this.isProcessingDeathblow = true;
    this.stats.deathblows++;
    this.boss.lives--;

    sound.playDeathblow();
    this.screenShake = 28;

    // Blood geyser explosion
    this.addBlood(this.boss.x, this.boss.y - 40, 75);
    this.addSpark(this.boss.x, this.boss.y - 40, 40, '#ff1a00');

    this.callbacks.onCinematic('deathblow', '忍 殺');

    setTimeout(() => {
      this.callbacks.onCinematic(null, '');
      this.isProcessingDeathblow = false;

      if (this.boss.lives > 0) {
        // Transition to Phase 2
        this.isPhase2 = true;
        this.boss.hp = this.boss.maxHp;
        this.boss.posture = 0;
        this.boss.state = 'idle';
        this.addFloatingText(this.boss.x, this.boss.y - 90, '第二階段・狂嵐', '#ff5533', 22);
      } else {
        // Final victory!
        this.endGame(true);
      }
      this.callbacks.onUpdateHUD();
    }, 1400);
  }

  private endGame(won: boolean) {
    this.isRunning = false;
    this.stats.durationSeconds = Math.round((Date.now() - this.gameStartTime) / 1000);

    if (won) {
      sound.playDeathblow();
      this.callbacks.onCinematic('tears', '拜 淚');
    } else {
      sound.playDeath();
      this.callbacks.onCinematic('death', '死');
    }

    setTimeout(() => {
      this.callbacks.onCinematic(null, '');
      this.callbacks.onGameEnd(won, this.stats);
    }, 2400);
  }

  // --- Effects Helpers ---
  private addSpark(x: number, y: number, count: number, color: string) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.5) * 14,
        life: 1.0,
        decay: Math.random() * 0.05 + 0.03,
        color,
        size: Math.random() * 3 + 1,
        gravity: 0.15,
      });
    }
  }

  private addBlood(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 1.2) * 8,
        life: 1.0,
        decay: Math.random() * 0.025 + 0.02,
        color: '#9e0d0d',
        size: Math.random() * 4.5 + 2,
        gravity: 0.35,
      });
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string, size: number) {
    this.floatingTexts.push({
      id: this.nextTextId++,
      x,
      y,
      text,
      color,
      size,
      life: 1.0,
      decay: 0.02,
      vy: -1.2,
    });
  }

  // --- Main Animation Loop ---
  private loop = () => {
    if (this.isRunning && !this.isPaused) {
      this.player.update(this.mode === 'charmless');
      this.boss.update();
      this.updateBossAI();
      this.handleCombatCollisions();

      if (this.screenShake > 0) {
        this.screenShake *= 0.88;
        if (this.screenShake < 0.3) this.screenShake = 0;
      }

      this.callbacks.onUpdateHUD();
    }

    this.renderer.render(
      this.player,
      this.boss,
      this.particles,
      this.petals,
      this.floatingTexts,
      this.screenShake,
      this.isPhase2,
      this.isPerilousThrust
    );

    this.animationFrameId = requestAnimationFrame(this.loop);
  };
}
