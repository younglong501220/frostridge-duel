import React from 'react';
import { Shield, Sparkles, Footprints, Heart, Swords } from 'lucide-react';
import { GameMode } from '../types/game';

interface GameHUDProps {
  bossHpPercent: number;
  bossPosturePercent: number;
  bossLives: number;
  bossMaxLives: number;
  bossName: string;
  bossTitle: string;
  playerHpPercent: number;
  playerPosturePercent: number;
  gourdsLeft: number;
  maxGourds: number;
  deflectStreak: number;
  perilousActive: boolean;
  cinematic: { type: 'deathblow' | 'tears' | 'death' | null; text: string };
  isStunned: boolean;
  mode: GameMode;
  onAttack: () => void;
  onGuardStart: () => void;
  onGuardEnd: () => void;
  onMikiri: () => void;
  onDashLeft: () => void;
  onDashRight: () => void;
  onHeal: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  bossHpPercent,
  bossPosturePercent,
  bossLives,
  bossMaxLives,
  bossName,
  bossTitle,
  playerHpPercent,
  playerPosturePercent,
  gourdsLeft,
  maxGourds,
  deflectStreak,
  perilousActive,
  cinematic,
  isStunned,
  mode,
  onAttack,
  onGuardStart,
  onGuardEnd,
  onMikiri,
  onDashLeft,
  onDashRight,
  onHeal,
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none select-none flex flex-col justify-between p-4 sm:p-6 overflow-hidden">
      {/* Top HUD: Boss Health, Posture, and Life Nodes */}
      <div className="w-full max-w-xl mx-auto flex flex-col items-center">
        {/* Boss Title & Name */}
        <div className="flex items-center gap-3 mb-1">
          {/* Life Nodes */}
          <div className="flex gap-1.5 items-center mr-2">
            {Array.from({ length: bossMaxLives }).map((_, i) => {
              const isAlive = i < bossLives;
              return (
                <div
                  key={i}
                  className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                    isAlive
                      ? 'bg-red-600 border-[#fce8a6] shadow-[0_0_12px_#ff2200]'
                      : 'bg-[#241a1a] border-[#554444] opacity-50'
                  }`}
                />
              );
            })}
          </div>

          <div className="text-center">
            <span className="text-xs tracking-widest text-[#d8975a] block uppercase font-mono">
              {bossTitle}
            </span>
            <h2 className="text-lg sm:text-xl font-bold tracking-[0.3em] text-[#efe3cb] drop-shadow-[0_2px_8px_rgba(255,50,0,0.5)]">
              {bossName}
            </h2>
          </div>
        </div>

        {/* Boss HP Bar */}
        <div className="w-full h-3 bg-[#181111]/90 border border-[#8b633b] rounded-xs shadow-inner overflow-hidden mb-1.5 relative">
          <div
            className="h-full bg-gradient-to-r from-[#7a0d0d] via-[#ad1818] to-[#991414] transition-all duration-150 ease-out"
            style={{ width: `${Math.max(0, Math.min(100, bossHpPercent))}%` }}
          />
        </div>

        {/* Boss Posture Bar (Grows from center outwards) */}
        <div className="w-3/4 sm:w-2/3 h-2 bg-[#120d0d]/85 border border-[#6b5033] rounded-xs relative overflow-hidden">
          <div
            className={`h-full absolute left-1/2 -translate-x-1/2 transition-all duration-100 ${
              bossPosturePercent > 80
                ? 'bg-gradient-to-r from-[#ff3700] via-[#ffaa00] to-[#ff3700] animate-pulse shadow-[0_0_12px_#ff4500]'
                : 'bg-gradient-to-r from-[#d96600] to-[#ff2b00]'
            }`}
            style={{ width: `${Math.max(0, Math.min(100, bossPosturePercent))}%` }}
          />
        </div>
      </div>

      {/* Center "危" (Perilous) Attack Warning Kanji */}
      {perilousActive && (
        <div className="absolute top-[32%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none animate-bounce">
          <div className="relative flex items-center justify-center">
            <span className="text-7xl sm:text-8xl font-black text-[#d00000] drop-shadow-[0_0_25px_#ff0000] scale-125 transition-transform duration-150 select-none">
              危
            </span>
            <div className="absolute w-28 h-28 rounded-full border border-red-600/40 animate-ping" />
          </div>
          <p className="text-center text-xs tracking-widest text-[#ff8080] font-bold mt-1 bg-black/60 px-2 py-0.5 rounded">
            按下【空白鍵 / 識破】踏刀
          </p>
        </div>
      )}

      {/* Cinematic Kanji Overlay ("忍殺", "拜淚", "死") */}
      {cinematic.type && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 pointer-events-none">
          <div className="text-center animate-pulse">
            <span
              className={`text-7xl sm:text-9xl font-black tracking-[0.25em] ${
                cinematic.type === 'death'
                  ? 'text-[#800d0d] drop-shadow-[0_0_40px_#400000]'
                  : 'text-[#d61313] drop-shadow-[0_0_45px_#ff1100]'
              }`}
            >
              {cinematic.text}
            </span>
          </div>
        </div>
      )}

      {/* Mid Right: Deflect Streak Counter */}
      {deflectStreak > 1 && (
        <div className="absolute right-6 top-28 bg-[#1f1311]/85 border border-[#a8652d] px-3 py-1.5 rounded shadow-lg backdrop-blur-xs flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#ffbe3b] animate-spin" />
          <span className="text-xs text-[#deb47e] font-semibold">完美彈刀連擊</span>
          <span className="text-base font-black text-[#ffd042] font-mono">x{deflectStreak}</span>
        </div>
      )}

      {/* Bottom Area: Player HUD and On-Screen Touch Action Controls */}
      <div className="w-full flex flex-col sm:flex-row items-end sm:items-end justify-between gap-4 mt-auto">
        {/* Player Health & Posture Gauges */}
        <div className="flex flex-col gap-1 w-full sm:w-72">
          {/* Posture Bar */}
          <div className="w-48 h-1.5 bg-[#120e0e]/85 border border-[#524438] relative overflow-hidden">
            <div
              className={`h-full absolute left-1/2 -translate-x-1/2 transition-all duration-100 ${
                playerPosturePercent > 80
                  ? 'bg-gradient-to-r from-[#ff4400] to-[#ffaa00] animate-pulse'
                  : 'bg-[#d17417]'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, playerPosturePercent))}%` }}
            />
          </div>

          {/* HP Bar */}
          <div className="w-full h-3.5 bg-[#1c1212]/90 border border-[#8b633b] rounded-xs shadow-inner overflow-hidden relative">
            <div
              className="h-full bg-gradient-to-r from-[#991414] via-[#c22121] to-[#991414] transition-all duration-100"
              style={{ width: `${Math.max(0, Math.min(100, playerHpPercent))}%` }}
            />
          </div>

          {/* Gourd Bottle & Status */}
          <div className="flex items-center justify-between text-xs text-[#c9b79c] pt-1">
            <div className="flex items-center gap-2">
              <span className="text-[#e28236] font-bold">隻狼 (狼)</span>
              {mode === 'charmless' && (
                <span className="bg-red-950/80 text-red-300 border border-red-800 px-1 py-0.2 rounded text-[10px]">
                  苦難模式
                </span>
              )}
            </div>

            {/* Healing Gourd Count */}
            <div className="flex items-center gap-1.5 bg-black/60 px-2 py-0.5 rounded border border-[#6b5138]">
              <Heart className="w-3.5 h-3.5 text-[#2bb384]" />
              <span className="font-mono text-sm font-bold text-[#4eedb7]">{gourdsLeft}</span>
              <span className="text-[10px] text-gray-400">/{maxGourds}</span>
            </div>
          </div>
        </div>

        {/* Action Controls for Mobile / Mouse / Quick Touch */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2 sm:gap-3 w-full sm:w-auto">
          {/* Dash Left */}
          <button
            type="button"
            onClick={onDashLeft}
            className="w-12 h-12 rounded-lg bg-[#241a17]/90 active:bg-[#3d2720] border border-[#785338] text-[#e8d8be] flex flex-col items-center justify-center shadow-md active:scale-95 transition-transform"
            title="向左墊步 (A)"
          >
            <Footprints className="w-4 h-4 text-[#deb47e]" />
            <span className="text-[10px] font-bold">左步</span>
          </button>

          {/* Dash Right */}
          <button
            type="button"
            onClick={onDashRight}
            className="w-12 h-12 rounded-lg bg-[#241a17]/90 active:bg-[#3d2720] border border-[#785338] text-[#e8d8be] flex flex-col items-center justify-center shadow-md active:scale-95 transition-transform"
            title="向右墊步 (D)"
          >
            <Footprints className="w-4 h-4 text-[#deb47e] scale-x-[-1]" />
            <span className="text-[10px] font-bold">右步</span>
          </button>

          {/* Healing Gourd Button */}
          <button
            type="button"
            onClick={onHeal}
            disabled={gourdsLeft <= 0}
            className={`w-12 h-12 rounded-lg border flex flex-col items-center justify-center shadow-md active:scale-95 transition-transform ${
              gourdsLeft > 0
                ? 'bg-[#152e24]/90 active:bg-[#1f4738] border-[#2bb384] text-[#86efac]'
                : 'bg-[#1b1a19]/50 border-gray-700 text-gray-600 opacity-60 cursor-not-allowed'
            }`}
            title="傷藥葫蘆 (E)"
          >
            <Heart className="w-4 h-4" />
            <span className="text-[10px] font-bold">藥 ({gourdsLeft})</span>
          </button>

          {/* Mikiri Counter Button */}
          <button
            type="button"
            onClick={onMikiri}
            className={`h-12 px-3 sm:px-4 rounded-lg border font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition-all ${
              perilousActive
                ? 'bg-red-700 hover:bg-red-600 border-red-400 text-white animate-pulse shadow-[0_0_15px_#ff0000]'
                : 'bg-[#291a18]/90 active:bg-[#402420] border-[#8c4632] text-[#ffbfb0]'
            }`}
            title="識破突刺 (空白鍵 Space)"
          >
            <Shield className="w-4 h-4" />
            <div className="flex flex-col items-start text-left">
              <span className="text-xs sm:text-sm leading-tight">識破踏刀</span>
              <span className="text-[9px] opacity-75">Space</span>
            </div>
          </button>

          {/* Deflect / Guard Button */}
          <button
            type="button"
            onMouseDown={onGuardStart}
            onMouseUp={onGuardEnd}
            onTouchStart={onGuardStart}
            onTouchEnd={onGuardEnd}
            className="h-12 px-3 sm:px-4 rounded-lg bg-[#2c1f17]/90 active:bg-[#4a3424] border border-[#a87648] text-[#f7e6ca] font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition-transform"
            title="彈刀 / 防禦 (K / 右鍵)"
          >
            <Shield className="w-4 h-4 text-[#ffd059]" />
            <div className="flex flex-col items-start text-left">
              <span className="text-xs sm:text-sm leading-tight">彈刀 / 防禦</span>
              <span className="text-[9px] opacity-75">K / 右鍵</span>
            </div>
          </button>

          {/* Attack / Deathblow Button */}
          <button
            type="button"
            onClick={onAttack}
            className={`h-12 px-4 sm:px-5 rounded-lg font-black flex items-center gap-2 shadow-lg active:scale-95 transition-all ${
              isStunned
                ? 'bg-gradient-to-r from-red-700 to-red-600 border-2 border-red-300 text-white animate-bounce shadow-[0_0_20px_#ff0000]'
                : 'bg-gradient-to-r from-[#942718] to-[#ab301e] hover:from-[#ab301e] hover:to-[#bd3a28] border border-[#e07560] text-[#fff3eb]'
            }`}
            title={isStunned ? '處決忍殺 (J / 左鍵)' : '斬擊 (J / 左鍵)'}
          >
            <Swords className="w-5 h-5 text-amber-200" />
            <div className="flex flex-col items-start text-left">
              <span className="text-sm sm:text-base leading-tight">
                {isStunned ? '忍 殺' : '斬 擊'}
              </span>
              <span className="text-[9px] opacity-80">J / 左鍵</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
