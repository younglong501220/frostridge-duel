import React from 'react';
import { BattleStats, GameMode } from '../types/game';
import { Award, Clock, Flame, RotateCcw, ShieldCheck, Swords } from 'lucide-react';

interface VictoryDefeatModalProps {
  won: boolean;
  stats: BattleStats;
  mode: GameMode;
  onRestart: () => void;
  onChangeMode: (mode: GameMode) => void;
}

export const VictoryDefeatModal: React.FC<VictoryDefeatModalProps> = ({
  won,
  stats,
  mode,
  onRestart,
  onChangeMode,
}) => {
  // Calculate combat rating
  const getRating = (): { rank: string; title: string; color: string } => {
    if (!won) return { rank: 'D', title: '落命敗卒', color: 'text-stone-400' };
    const score = stats.deflects * 25 + stats.mikiriCount * 50 + stats.maxDeflectStreak * 30 - stats.hitsTaken * 20;
    if (score >= 450 || (stats.hitsTaken <= 1 && stats.deflects >= 10)) {
      return { rank: 'S', title: '葦名之神・劍聖', color: 'text-[#ffd700]' };
    }
    if (score >= 280) {
      return { rank: 'A', title: '影忍宗師', color: 'text-[#ff9800]' };
    }
    if (score >= 150) {
      return { rank: 'B', title: '絕技浪人', color: 'text-[#e0e0e0]' };
    }
    return { rank: 'C', title: '葦名精銳', color: 'text-[#b0bec5]' };
  };

  const rating = getRating();

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-lg bg-[#140e0d] border-2 border-[#69482f] rounded-xl p-6 sm:p-8 shadow-[0_0_50px_rgba(200,50,0,0.35)] flex flex-col items-center text-center">
        {/* Title Kanji */}
        <h1
          className={`text-5xl sm:text-6xl font-black tracking-[0.25em] mb-2 ${
            won
              ? 'text-[#d42626] drop-shadow-[0_0_25px_#ff2a00]'
              : 'text-[#821c1c] drop-shadow-[0_0_20px_#470a0a]'
          }`}
        >
          {won ? '不死斬 斷絕' : '落 命'}
        </h1>
        <p className="text-sm tracking-widest text-[#a89582] mb-6">
          {won ? '—— 敵將首級已取，葦名月下之誓 ——' : '—— 勝敗乃兵家常事，忍殺之志未熄 ——'}
        </p>

        {/* Rating Badge */}
        <div className="bg-[#211614] border border-[#5c3e29] rounded-lg p-3 w-full mb-6 flex items-center justify-around">
          <div className="flex flex-col items-center">
            <span className="text-xs text-[#9c8974]">評定階級</span>
            <span className={`text-4xl font-black ${rating.color}`}>{rating.rank}</span>
          </div>
          <div className="h-10 w-px bg-[#453124]" />
          <div className="flex flex-col items-center">
            <span className="text-xs text-[#9c8974]">稱號</span>
            <span className="text-lg font-bold text-[#e8d7c1]">{rating.title}</span>
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 gap-3 w-full text-left mb-6 text-sm">
          <div className="bg-[#1b1210] border border-[#3d291e] rounded p-2.5 flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#f5a623]" />
            <div>
              <div className="text-[11px] text-[#9c8974]">完美彈刀</div>
              <div className="text-base font-bold text-[#ebd9c5]">{stats.deflects} 次</div>
            </div>
          </div>

          <div className="bg-[#1b1210] border border-[#3d291e] rounded p-2.5 flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-[#ff4d2d]" />
            <div>
              <div className="text-[11px] text-[#9c8974]">識破突刺 (Mikiri)</div>
              <div className="text-base font-bold text-[#ebd9c5]">{stats.mikiriCount} 次</div>
            </div>
          </div>

          <div className="bg-[#1b1210] border border-[#3d291e] rounded p-2.5 flex items-center gap-2.5">
            <Swords className="w-5 h-5 text-[#4ade80]" />
            <div>
              <div className="text-[11px] text-[#9c8974]">最高連彈 Streak</div>
              <div className="text-base font-bold text-[#ebd9c5]">{stats.maxDeflectStreak} 連擊</div>
            </div>
          </div>

          <div className="bg-[#1b1210] border border-[#3d291e] rounded p-2.5 flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-[#60a5fa]" />
            <div>
              <div className="text-[11px] text-[#9c8974]">死鬥時間</div>
              <div className="text-base font-bold text-[#ebd9c5]">{stats.durationSeconds} 秒</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <button
            type="button"
            onClick={onRestart}
            className="flex-1 py-3 px-5 rounded-lg bg-gradient-to-r from-[#9e2718] to-[#bf3624] hover:from-[#b83120] hover:to-[#d4412c] text-[#fff2eb] font-bold flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            拔刀重戰
          </button>

          <button
            type="button"
            onClick={() => onChangeMode(mode === 'boss' ? 'practice' : 'boss')}
            className="py-3 px-4 rounded-lg bg-[#2b1f1a] hover:bg-[#3d2d26] border border-[#69482f] text-[#ded0bc] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Award className="w-4 h-4 text-[#d99859]" />
            {mode === 'boss' ? '前往修行道場' : '挑戰名將劍聖'}
          </button>
        </div>
      </div>
    </div>
  );
};
