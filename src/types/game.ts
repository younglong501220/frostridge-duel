export type FighterActionState =
  | 'idle'
  | 'attack'
  | 'deflect'
  | 'guard'
  | 'dash'
  | 'thrust'
  | 'sweep'
  | 'stunned'
  | 'mikiri'
  | 'heal'
  | 'deathblow'
  | 'dead';

export type GameMode = 'boss' | 'practice' | 'charmless';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  color: string;
  size: number;
  gravity?: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  size: number;
  life: number;
  decay: number;
  vy: number;
}

export interface Petal {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  angle: number;
  angleSpeed: number;
}

export interface BattleStats {
  durationSeconds: number;
  deflects: number;
  blocks: number;
  hitsDealt: number;
  hitsTaken: number;
  mikiriCount: number;
  deathblows: number;
  maxDeflectStreak: number;
  currentDeflectStreak: number;
  gourdUsesLeft: number;
  maxGourdUses: number;
}

export interface BossConfig {
  name: string;
  title: string;
  maxHp: number;
  maxPosture: number;
  lives: number;
  speed: number;
}
