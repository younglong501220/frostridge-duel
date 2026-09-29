import React from 'react';
import { X, Shield, Swords, Flame, Heart, AlertTriangle } from 'lucide-react';

interface InstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstructionsModal: React.FC<InstructionsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-fade-in">
      <div className="w-full max-w-xl bg-[#140e0d] border-2 border-[#735034] rounded-xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#473021] pb-3 mb-4">
          <h2 className="text-xl font-bold tracking-[0.2em] text-[#edd9c0] flex items-center gap-2">
            <Swords className="w-5 h-5 text-[#d97c38]" />
            隻狼戰鬥秘傳書 (戰鬥指南)
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-[#a6917b] hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-[#d4c3ad] leading-relaxed">
          {/* Deflect */}
          <div className="bg-[#1f1513] border border-[#4d3222] rounded-lg p-3.5 flex gap-3 items-start">
            <Shield className="w-6 h-6 text-[#ffbe3b] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-[#f2e2cb] mb-1">1. 極致打鐵：彈刀判定 (Deflect)</h3>
              <p className="text-xs text-[#b8a591]">
                在敵刃即將砍中的一瞬間按下 <kbd className="px-1.5 py-0.5 bg-black/60 rounded border border-gray-600 text-amber-200">K</kbd> 或 <span className="text-amber-200 font-bold">滑鼠右鍵</span>。
                完美彈刀不會受到任何血量傷害，更不會因軀幹滿值而破防，並可對敵方造成巨額體幹反震傷害！持續按住防禦能使自身體幹加速冷卻回歸。
              </p>
            </div>
          </div>

          {/* Mikiri */}
          <div className="bg-[#1f1513] border border-[#4d3222] rounded-lg p-3.5 flex gap-3 items-start">
            <AlertTriangle className="w-6 h-6 text-[#ff3300] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-[#f2e2cb] mb-1">2. 「危」字突刺：識破踏刀 (Mikiri Counter)</h3>
              <p className="text-xs text-[#b8a591]">
                當敵人發動不可普通格擋的強大突刺時，畫面將閃現血紅 <span className="text-red-500 font-black">「危」</span> 字警示。
                此時立即按下 <kbd className="px-1.5 py-0.5 bg-black/60 rounded border border-gray-600 text-red-200">空白鍵 Space</kbd> 或點擊螢幕上的【識破】按鈕，
                狼會猛踩敵刃直接壓制地面，造成敵人大幅軀幹崩潰與失衡！
              </p>
            </div>
          </div>

          {/* Posture & HP */}
          <div className="bg-[#1f1513] border border-[#4d3222] rounded-lg p-3.5 flex gap-3 items-start">
            <Flame className="w-6 h-6 text-[#ff6622] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-[#f2e2cb] mb-1">3. 軀幹體幹與血量聯動機制</h3>
              <p className="text-xs text-[#b8a591]">
                敵人的體幹恢復速度取決於其剩餘生命值。在對決初期藉由普通斬擊或識破消磨 Boss 血量，能使其後續體幹恢復大幅減緩，更容易打至體幹全滿進入崩潰態！
              </p>
            </div>
          </div>

          {/* Shinobi Deathblow */}
          <div className="bg-[#1f1513] border border-[#4d3222] rounded-lg p-3.5 flex gap-3 items-start">
            <Swords className="w-6 h-6 text-[#e62e2e] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-[#f2e2cb] mb-1">4. 忍殺處決 (Shinobi Deathblow)</h3>
              <p className="text-xs text-[#b8a591]">
                當敵方體幹條全滿或血量歸零，敵人將陷入失衡硬直並浮現 <span className="text-red-400 font-bold">血紅殺點</span>。靠近並按下 <kbd className="px-1.5 py-0.5 bg-black/60 rounded border border-gray-600 text-amber-200">J</kbd> 或點擊【忍殺】，即可貫穿斬殺！
              </p>
            </div>
          </div>

          {/* Healing Gourd */}
          <div className="bg-[#1f1513] border border-[#4d3222] rounded-lg p-3.5 flex gap-3 items-start">
            <Heart className="w-6 h-6 text-[#2bb384] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-[#f2e2cb] mb-1">5. 傷藥葫蘆 (Healing Gourd)</h3>
              <p className="text-xs text-[#b8a591]">
                按下 <kbd className="px-1.5 py-0.5 bg-black/60 rounded border border-gray-600 text-green-200">E</kbd> 或點擊【藥】，飲用葫蘆立即回復 60% 體力。請在拉開距離後使用以免飲藥時遭敵襲擊。
              </p>
            </div>
          </div>

          {/* Controls Summary Table */}
          <div className="pt-2">
            <h4 className="font-bold text-[#e6d6c1] text-xs mb-2">操作按鍵對照表：</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className="bg-black/50 p-2 rounded border border-[#423126]">
                <div className="text-amber-400 font-bold mb-1">J / 左鍵</div>
                <div className="text-gray-300">普通斬擊 / 忍殺</div>
              </div>
              <div className="bg-black/50 p-2 rounded border border-[#423126]">
                <div className="text-amber-400 font-bold mb-1">K / 右鍵</div>
                <div className="text-gray-300">彈刀 / 防禦</div>
              </div>
              <div className="bg-black/50 p-2 rounded border border-[#423126]">
                <div className="text-amber-400 font-bold mb-1">空白鍵 Space</div>
                <div className="text-gray-300">識破突刺 (Mikiri)</div>
              </div>
              <div className="bg-black/50 p-2 rounded border border-[#423126]">
                <div className="text-amber-400 font-bold mb-1">A / D 鍵</div>
                <div className="text-gray-300">左右墊步移位</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-6 rounded-lg bg-[#3b271d] hover:bg-[#52372a] text-[#edd9c0] font-bold text-sm transition-colors"
          >
            領悟戰法，拔刀開戰
          </button>
        </div>
      </div>
    </div>
  );
};
