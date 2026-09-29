/**
 * Web Audio API procedural sound engine for Sekiro mini game.
 * Generates all sword clashes, deflections, blocks, perilous warnings, and deathblows dynamically.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  public isMuted: boolean = false;
  public masterVolume: number = 0.8;
  private masterGain: GainNode | null = null;

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    } else if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);
    }
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  // 完美彈刀 - 高亢清脆的金屬打鐵碰撞音，帶有高頻諧波與混響餘震
  playParry(pitchShift: number = 1.0) {
    if (!this.ctx || this.isMuted) return;
    this.init();
    const now = this.ctx.currentTime;
    const dest = this.masterGain || this.ctx.destination;

    // 核心高音諧波震盪器
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const osc3 = this.ctx.createOscillator();
    const noiseNode = this.createNoiseBuffer(0.04);

    const gain1 = this.ctx.createGain();
    const gain2 = this.ctx.createGain();
    const gain3 = this.ctx.createGain();
    const noiseGain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc3.type = 'sawtooth';

    const baseFreq = 3400 * pitchShift;
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc1.frequency.exponentialRampToValueAtTime(1200 * pitchShift, now + 0.18);

    osc2.frequency.setValueAtTime(5200 * pitchShift, now);
    osc2.frequency.exponentialRampToValueAtTime(1800 * pitchShift, now + 0.25);

    osc3.frequency.setValueAtTime(1450 * pitchShift, now);
    osc3.frequency.exponentialRampToValueAtTime(450 * pitchShift, now + 0.1);

    gain1.gain.setValueAtTime(0.8, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    gain2.gain.setValueAtTime(0.5, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    gain3.gain.setValueAtTime(0.3, now);
    gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    noiseGain.gain.setValueAtTime(0.5, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.04);

    osc1.connect(gain1);
    osc2.connect(gain2);
    osc3.connect(gain3);
    noiseNode.connect(noiseGain);

    gain1.connect(dest);
    gain2.connect(dest);
    gain3.connect(dest);
    noiseGain.connect(dest);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    noiseNode.start(now);

    osc1.stop(now + 0.42);
    osc2.stop(now + 0.42);
    osc3.stop(now + 0.2);
  }

  // 普通格擋 - 低沉粗重悶響
  playBlock() {
    if (!this.ctx || this.isMuted) return;
    this.init();
    const now = this.ctx.currentTime;
    const dest = this.masterGain || this.ctx.destination;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);

    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  // 刀刃斬入血肉
  playHit() {
    if (!this.ctx || this.isMuted) return;
    this.init();
    const now = this.ctx.currentTime;
    const dest = this.masterGain || this.ctx.destination;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.22);

    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    // 噴血撕裂噪音
    const noise = this.createNoiseBuffer(0.08);
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    osc.connect(gain);
    gain.connect(dest);
    noise.connect(noiseGain);
    noiseGain.connect(dest);

    osc.start(now);
    noise.start(now);
    osc.stop(now + 0.22);
  }

  // 「危」字警告音 - 空靈尖銳的日式危險預警音
  playPerilous() {
    if (!this.ctx || this.isMuted) return;
    this.init();
    const now = this.ctx.currentTime;
    const dest = this.masterGain || this.ctx.destination;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';

    osc1.frequency.setValueAtTime(960, now);
    osc1.frequency.exponentialRampToValueAtTime(480, now + 0.45);

    osc2.frequency.setValueAtTime(1440, now);
    osc2.frequency.exponentialRampToValueAtTime(720, now + 0.45);

    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(dest);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.48);
    osc2.stop(now + 0.48);
  }

  // 識破踩刀 (Mikiri Counter) - 沉重踏刀、刀刃被壓制進地面的強大金屬撞擊重音
  playMikiri() {
    if (!this.ctx || this.isMuted) return;
    this.init();
    const now = this.ctx.currentTime;
    const dest = this.masterGain || this.ctx.destination;

    // 低頻重踏
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(140, now);
    subOsc.frequency.exponentialRampToValueAtTime(30, now + 0.3);
    subGain.gain.setValueAtTime(0.9, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    // 金屬受壓刮擦
    const metalOsc = this.ctx.createOscillator();
    const metalGain = this.ctx.createGain();
    metalOsc.type = 'triangle';
    metalOsc.frequency.setValueAtTime(2400, now);
    metalOsc.frequency.exponentialRampToValueAtTime(400, now + 0.25);
    metalGain.gain.setValueAtTime(0.6, now);
    metalGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    subOsc.connect(subGain);
    subGain.connect(dest);
    metalOsc.connect(metalGain);
    metalGain.connect(dest);

    subOsc.start(now);
    metalOsc.start(now);
    subOsc.stop(now + 0.35);
    metalOsc.stop(now + 0.35);
  }

  // 忍殺處決 - 震撼的日本戰鼓衝擊與貫穿血肉之音
  playDeathblow() {
    if (!this.ctx || this.isMuted) return;
    this.init();
    const now = this.ctx.currentTime;
    const dest = this.masterGain || this.ctx.destination;

    // 戰鼓低音
    const drum = this.ctx.createOscillator();
    const drumGain = this.ctx.createGain();
    drum.type = 'sawtooth';
    drum.frequency.setValueAtTime(180, now);
    drum.frequency.exponentialRampToValueAtTime(28, now + 0.7);

    drumGain.gain.setValueAtTime(1.0, now);
    drumGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    drum.connect(drumGain);
    drumGain.connect(dest);
    drum.start(now);
    drum.stop(now + 0.85);

    // 刀刃刺入貫穿
    const stab = this.ctx.createOscillator();
    const stabGain = this.ctx.createGain();
    stab.type = 'sawtooth';
    stab.frequency.setValueAtTime(520, now);
    stab.frequency.exponentialRampToValueAtTime(100, now + 0.3);
    stabGain.gain.setValueAtTime(0.7, now);
    stabGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    stab.connect(stabGain);
    stabGain.connect(dest);
    stab.start(now);
    stab.stop(now + 0.3);
  }

  // 體幹崩潰破防音
  playPostureBreak() {
    if (!this.ctx || this.isMuted) return;
    this.init();
    const now = this.ctx.currentTime;
    const dest = this.masterGain || this.ctx.destination;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.5);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.55);
  }

  // 傷藥葫蘆飲用
  playHeal() {
    if (!this.ctx || this.isMuted) return;
    this.init();
    const now = this.ctx.currentTime;
    const dest = this.masterGain || this.ctx.destination;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(350, now);
    osc.frequency.exponentialRampToValueAtTime(700, now + 0.35);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  // 墊步風聲
  playDash() {
    if (!this.ctx || this.isMuted) return;
    this.init();
    const now = this.ctx.currentTime;
    const dest = this.masterGain || this.ctx.destination;

    const noise = this.createNoiseBuffer(0.12);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);
    filter.Q.setValueAtTime(2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(now);
  }

  // 揮刀劃空音
  playSlashSwing() {
    if (!this.ctx || this.isMuted) return;
    this.init();
    const now = this.ctx.currentTime;
    const dest = this.masterGain || this.ctx.destination;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.1);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  // 死亡喪鐘
  playDeath() {
    if (!this.ctx || this.isMuted) return;
    this.init();
    const now = this.ctx.currentTime;
    const dest = this.masterGain || this.ctx.destination;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 2.0);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 2.2);
  }

  private createNoiseBuffer(duration: number): AudioBufferSourceNode {
    if (!this.ctx) throw new Error('AudioContext missing');
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    return noise;
  }
}

export const sound = new SoundEngine();
