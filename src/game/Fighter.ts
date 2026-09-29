import { FighterActionState, Particle, FloatingText } from '../types/game';
import { sound } from '../audio/soundEngine';

export class Fighter {
  public x: number;
  public y: number = 380;
  public width: number = 44;
  public height: number = 88;
  public isBoss: boolean;
  public color: string;

  public maxHp: number;
  public hp: number;
  public maxPosture: number;
  public posture: number = 0;
  public postureRecoverTimer: number = 0;

  public state: FighterActionState = 'idle';
  public stateTimer: number = 0;
  public comboStep: number = 0;
  public facing: number = 1; // 1 = right, -1 = left

  public speed: number = 4.0;
  public lives: number = 1;
  public maxLives: number = 1;

  public target: Fighter | null = null;
  public consecutiveGuardTaps: number = 0;
  public guardTapDecay: number = 0;

  // Healing items for player
  public gourds: number = 3;
  public maxGourds: number = 3;

  // Animation visual properties
  public slashAngle: number = 0;
  public trailPositions: { x: number; y: number; alpha: number }[] = [];

  constructor(x: number, isBoss: boolean, maxHp: number = 100, maxPosture: number = 100, lives: number = 1) {
    this.x = x;
    this.isBoss = isBoss;
    this.color = isBoss ? '#bd3a2b' : '#d49658';
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.maxPosture = maxPosture;
    this.lives = lives;
    this.maxLives = lives;
    this.facing = isBoss ? -1 : 1;
  }

  update(isCharmless: boolean = false) {
    // Posture recovery mechanic based on remaining HP percentage
    const hpRatio = Math.max(0, this.hp / this.maxHp);
    if (this.state === 'idle' || this.state === 'guard') {
      this.postureRecoverTimer++;
      if (this.postureRecoverTimer > 35) {
        // Holding guard doubles recovery speed
        let recoveryRate = this.state === 'guard' ? 0.85 : 0.45;
        if (hpRatio > 0.75) {
          recoveryRate *= 1.3;
        } else if (hpRatio < 0.5) {
          recoveryRate *= 0.5;
        } else if (hpRatio < 0.25) {
          recoveryRate *= 0.25;
        }
        this.posture = Math.max(0, this.posture - recoveryRate);
      }
    } else {
      this.postureRecoverTimer = 0;
    }

    // Decay consecutive guard spam penalty
    if (this.guardTapDecay > 0) {
      this.guardTapDecay--;
      if (this.guardTapDecay === 0) {
        this.consecutiveGuardTaps = Math.max(0, this.consecutiveGuardTaps - 1);
      }
    }

    // Handle active state timers
    if (this.stateTimer > 0) {
      this.stateTimer--;
      if (this.stateTimer === 0) {
        if (this.state === 'deflect') {
          // If deflect expires and button still down, caller might transition to guard
          this.state = 'guard';
        } else if (this.state !== 'stunned' && this.state !== 'dead') {
          this.state = 'idle';
        }
      }
    }

    // Update trail
    if (this.state === 'dash' || this.state === 'attack' || this.state === 'thrust') {
      this.trailPositions.unshift({ x: this.x, y: this.y, alpha: 0.6 });
      if (this.trailPositions.length > 5) this.trailPositions.pop();
    } else {
      if (this.trailPositions.length > 0) {
        this.trailPositions.shift();
      }
    }

    // Boundary constraints
    this.x = Math.max(90, Math.min(870, this.x));
  }

  attack(): boolean {
    if (this.state === 'idle' || this.state === 'guard') {
      this.state = 'attack';
      this.stateTimer = 18; // 18 frames duration
      this.comboStep = (this.comboStep + 1) % 3;
      sound.playSlashSwing();
      return true;
    }
    return false;
  }

  guard() {
    if (this.state === 'idle' || this.state === 'deflect') {
      // Sekiro deflect timing: 8 frames initial window.
      // Deflect spam penalty: if tapped repeatedly in <20 frames, deflect window narrows
      this.consecutiveGuardTaps++;
      this.guardTapDecay = 24;

      const parryWindow = Math.max(4, 9 - Math.min(4, this.consecutiveGuardTaps));
      this.state = 'deflect';
      this.stateTimer = parryWindow;
    }
  }

  releaseGuard() {
    if (this.state === 'guard' || this.state === 'deflect') {
      this.state = 'idle';
      this.stateTimer = 0;
    }
  }

  dash(dir: number): boolean {
    if (this.state === 'idle' || this.state === 'guard') {
      this.state = 'dash';
      this.stateTimer = 14;
      this.x += dir * 55;
      sound.playDash();
      return true;
    }
    return false;
  }

  heal(): boolean {
    if ((this.state === 'idle' || this.state === 'guard') && this.gourds > 0 && this.hp < this.maxHp) {
      this.gourds--;
      this.state = 'heal';
      this.stateTimer = 28;
      const healAmount = this.maxHp * 0.6;
      this.hp = Math.min(this.maxHp, this.hp + healAmount);
      sound.playHeal();
      return true;
    }
    return false;
  }

  takeDamage(
    damage: number,
    postureDmg: number,
    isThrust: boolean = false,
    isCharmless: boolean = false
  ): {
    outcome: 'deflect' | 'block' | 'hit';
    damageDone: number;
    postureDone: number;
  } {
    // 1. Deflect Check
    if (this.state === 'deflect') {
      sound.playParry(this.isBoss ? 0.9 : 1.1);
      // Attacker takes huge posture damage
      const returnPostureDmg = postureDmg * 1.8;
      if (this.target) {
        this.target.posture = Math.min(this.target.maxPosture, this.target.posture + returnPostureDmg);
        this.target.postureRecoverTimer = -60;
      }
      // Deflector takes ZERO hp damage and no posture break (even if posture full)
      return { outcome: 'deflect', damageDone: 0, postureDone: returnPostureDmg };
    }

    // 2. Standard Guard (Thrust piercing check)
    if (this.state === 'guard') {
      if (isThrust) {
        // Thrust attacks pierce normal guard!
        sound.playHit();
        const pierceDmg = damage * 1.2;
        this.hp = Math.max(0, this.hp - pierceDmg);
        this.posture = Math.min(this.maxPosture, this.posture + postureDmg * 1.2);
        return { outcome: 'hit', damageDone: pierceDmg, postureDone: postureDmg };
      }

      // Normal block
      sound.playBlock();
      let chipDamage = 0;
      if (isCharmless && !this.isBoss) {
        // Kuro's Charm absent: chip damage through standard block
        chipDamage = Math.floor(damage * 0.25);
        this.hp = Math.max(0, this.hp - chipDamage);
      }
      this.posture = Math.min(this.maxPosture, this.posture + postureDmg * 1.1);
      return { outcome: 'block', damageDone: chipDamage, postureDone: postureDmg };
    }

    // 3. Direct Flesh Hit
    sound.playHit();
    this.hp = Math.max(0, this.hp - damage);
    this.posture = Math.min(this.maxPosture, this.posture + postureDmg * 0.85);
    return { outcome: 'hit', damageDone: damage, postureDone: postureDmg };
  }
}
