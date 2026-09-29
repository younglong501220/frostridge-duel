import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from '../game/GameEngine';
import { GameHUD } from './GameHUD';
import { VictoryDefeatModal } from './VictoryDefeatModal';
import { InstructionsModal } from './InstructionsModal';
import { BattleStats, GameMode } from '../types/game';
import { Volume2, VolumeX, HelpCircle, Swords, RotateCcw, Shield, Sparkles } from 'lucide-react';
import { sound } from '../audio/soundEngine';

export const SekiroGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [mode, setMode] = useState<GameMode>('boss');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showInstructions, setShowInstructions] = useState<boolean>(false);

  // HUD dynamic states
  const [bossHpPercent, setBossHpPercent] = useState<number>(100);
  const [bossPosturePercent, setBossPosturePercent] = useState<number>(0);
  const [bossLives, setBossLives] = useState<number>(2);
  const [bossMaxLives, setBossMaxLives] = useState<number>(2);
  const [bossName, setBossName] = useState<string>('葦名之影・無名劍聖');
  const [bossTitle, setBossTitle] = useState<string>('ASHINA SHADOW');

  const [playerHpPercent, setPlayerHpPercent] = useState<number>(100);
  const [playerPosturePercent, setPlayerPosturePercent] = useState<number>(0);
  const [gourdsLeft, setGourdsLeft] = useState<number>(3);
  const [maxGourds, setMaxGourds] = useState<number>(3);
  const [deflectStreak, setDeflectStreak] = useState<number>(0);
  const [isBossStunned, setIsBossStunned] = useState<boolean>(false);

  const [perilousActive, setPerilousActive] = useState<boolean>(false);
  const [cinematic, setCinematic] = useState<{ type: 'deathblow' | 'tears' | 'death' | null; text: string }>({
    type: null,
    text: '',
  });

  // End game state
  const [gameResult, setGameResult] = useState<{
    showModal: boolean;
    won: boolean;
    stats: BattleStats;
  }>({
    showModal: false,
    won: false,
    stats: {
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
    },
  });

  // Update HUD from game loop
  const updateHUD = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;

    setBossHpPercent((engine.boss.hp / engine.boss.maxHp) * 100);
    setBossPosturePercent((engine.boss.posture / engine.boss.maxPosture) * 100);
    setBossLives(engine.boss.lives);
    setBossMaxLives(engine.boss.maxLives);
    setIsBossStunned(engine.boss.state === 'stunned');

    setPlayerHpPercent((engine.player.hp / engine.player.maxHp) * 100);
    setPlayerPosturePercent((engine.player.posture / engine.player.maxPosture) * 100);
    setGourdsLeft(engine.player.gourds);
    setMaxGourds(engine.player.maxGourds);
  }, []);

  // Initialize engine once canvas mounted
  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new GameEngine(canvasRef.current, {
      onUpdateHUD: updateHUD,
      onPerilousChange: (active) => setPerilousActive(active),
      onCinematic: (type, text) => setCinematic({ type, text }),
      onGameEnd: (won, stats) => {
        setGameResult({
          showModal: true,
          won,
          stats,
        });
      },
      onStreakUpdate: (streak) => setDeflectStreak(streak),
    });

    engineRef.current = engine;

    return () => {
      engine.stop();
    };
  }, [updateHUD]);

  // Start or restart game with mode
  const startGame = useCallback((selectedMode: GameMode = mode) => {
    sound.init();
    setMode(selectedMode);
    setHasStarted(true);
    setGameResult((prev) => ({ ...prev, showModal: false }));

    if (selectedMode === 'practice') {
      setBossName('不死半兵衛');
      setBossTitle('HANBEI THE UNDYING');
    } else if (selectedMode === 'charmless') {
      setBossName('葦名劍聖・修羅之境');
      setBossTitle('ASHINA SWORD SAINT - CHARMLESS');
    } else {
      setBossName('葦名之影・無名劍聖');
      setBossTitle('ASHINA SHADOW');
    }

    if (engineRef.current) {
      engineRef.current.start(selectedMode);
    }
  }, [mode]);

  // Toggle Mute
  const toggleMute = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  // Keyboard Event Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!hasStarted) return;
      const engine = engineRef.current;
      if (!engine || !engine.isRunning) return;

      if (e.key === 'j' || e.key === 'J') {
        engine.handleAttack();
      } else if (e.key === 'k' || e.key === 'K') {
        engine.handleGuard();
      } else if (e.code === 'Space') {
        e.preventDefault();
        engine.handleMikiri();
      } else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        engine.handleDash(-1);
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        engine.handleDash(1);
      } else if (e.key === 'e' || e.key === 'E') {
        engine.handleHeal();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (e.key === 'k' || e.key === 'K') {
        engine.handleReleaseGuard();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [hasStarted]);

  // Mouse controls support on Canvas
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!hasStarted || !engineRef.current?.isRunning) return;
    if (e.button === 0) {
      engineRef.current.handleAttack();
    } else if (e.button === 2) {
      engineRef.current.handleGuard();
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!hasStarted || !engineRef.current?.isRunning) return;
    if (e.button === 2) {
      engineRef.current.handleReleaseGuard();
    }
  };

  return (
    <div className="w-full h-screen bg-[#070505] flex flex-col items-center justify-between text-[#ece1cf] relative overflow-hidden select-none">
      {/* Top Header Bar */}
      <header className="w-full max-w-5xl px-4 py-2 flex items-center justify-between z-20 border-b border-[#2d2019]/60">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl font-black text-[#e83e20] drop-shadow-[0_0_10px_#ff2600] font-['Cinzel',serif]">
              SEKIRO
            </span>
            <span className="text-xs sm:text-sm tracking-widest text-[#d6c4ae] font-bold">
              隻狼：葦名月下死鬥
            </span>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="hidden sm:flex items-center bg-[#1c1412] p-0.5 rounded-lg border border-[#4d3527] ml-4 text-xs">
            <button
              type="button"
              onClick={() => startGame('boss')}
              className={`px-2.5 py-1 rounded transition-colors ${
                mode === 'boss'
                  ? 'bg-[#852316] text-white font-bold'
                  : 'text-[#9c8976] hover:text-[#d6c4ae]'
              }`}
            >
              標準對決
            </button>
            <button
              type="button"
              onClick={() => startGame('practice')}
              className={`px-2.5 py-1 rounded transition-colors ${
                mode === 'practice'
                  ? 'bg-[#852316] text-white font-bold'
                  : 'text-[#9c8976] hover:text-[#d6c4ae]'
              }`}
            >
              修行道場
            </button>
            <button
              type="button"
              onClick={() => startGame('charmless')}
              className={`px-2.5 py-1 rounded transition-colors ${
                mode === 'charmless'
                  ? 'bg-[#852316] text-white font-bold'
                  : 'text-[#9c8976] hover:text-[#d6c4ae]'
              }`}
            >
              苦難鐘鬼
            </button>
          </div>
        </div>

        {/* Right Tools: Audio & Instructions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            className="p-1.5 rounded-lg bg-[#1e1513] hover:bg-[#33221e] border border-[#523929] text-[#c9b59d] transition-colors"
            title={isMuted ? '取消靜音' : '靜音'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-[#ffd154]" />}
          </button>

          <button
            type="button"
            onClick={() => setShowInstructions(true)}
            className="p-1.5 rounded-lg bg-[#1e1513] hover:bg-[#33221e] border border-[#523929] text-[#c9b59d] transition-colors flex items-center gap-1 text-xs"
            title="查看操作與機制說明"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden sm:inline">戰鬥指南</span>
          </button>
        </div>
      </header>

      {/* Main Game Screen Container */}
      <main className="flex-1 w-full flex items-center justify-center p-2 sm:p-4 max-h-[calc(100vh-100px)]">
        <div
          id="game-container"
          className="relative w-full max-w-[960px] aspect-[16/9] border-2 border-[#543b2a] shadow-[0_0_40px_rgba(200,45,20,0.35),inset_0_0_60px_rgba(0,0,0,0.9)] bg-black rounded-lg overflow-hidden flex items-center justify-center"
          onContextMenu={(e) => e.preventDefault()}
        >
          {/* Canvas Rendering Area */}
          <canvas
            ref={canvasRef}
            width={960}
            height={540}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            className="w-full h-full block cursor-crosshair"
          />

          {/* Interactive HUD Overlay */}
          {hasStarted && (
            <GameHUD
              bossHpPercent={bossHpPercent}
              bossPosturePercent={bossPosturePercent}
              bossLives={bossLives}
              bossMaxLives={bossMaxLives}
              bossName={bossName}
              bossTitle={bossTitle}
              playerHpPercent={playerHpPercent}
              playerPosturePercent={playerPosturePercent}
              gourdsLeft={gourdsLeft}
              maxGourds={maxGourds}
              deflectStreak={deflectStreak}
              perilousActive={perilousActive}
              cinematic={cinematic}
              isStunned={isBossStunned}
              mode={mode}
              onAttack={() => engineRef.current?.handleAttack()}
              onGuardStart={() => engineRef.current?.handleGuard()}
              onGuardEnd={() => engineRef.current?.handleReleaseGuard()}
              onMikiri={() => engineRef.current?.handleMikiri()}
              onDashLeft={() => engineRef.current?.handleDash(-1)}
              onDashRight={() => engineRef.current?.handleDash(1)}
              onHeal={() => engineRef.current?.handleHeal()}
            />
          )}

          {/* Start Screen Prompt (Before Opening Play) */}
          {!hasStarted && (
            <div
              onClick={() => startGame('boss')}
              className="absolute inset-0 bg-[#0d0a0a]/90 backdrop-blur-xs flex flex-col items-center justify-center cursor-pointer z-30 transition-opacity p-6 text-center"
            >
              <div className="relative mb-6">
                <h1 className="text-4xl sm:text-6xl font-black tracking-[0.25em] text-[#f2e6d2] drop-shadow-[0_0_25px_rgba(255,60,0,0.7)]">
                  隻 狼：暗影決鬥
                </h1>
                <p className="text-xs sm:text-sm tracking-[0.4em] text-[#d69251] font-serif mt-2">
                  SEKIRO : SHADOWS DIE TWICE - ASHINA DUEL
                </p>
              </div>

              <div className="w-16 h-0.5 bg-[#823321] mb-6" />

              <div className="space-y-3 mb-8 text-xs sm:text-sm text-[#b8a288]">
                <p className="flex items-center justify-center gap-2">
                  <Shield className="w-4 h-4 text-amber-400" />
                  極致打鐵：精準彈刀（Deflect）化解斬擊並削弱敵軀幹
                </p>
                <p className="flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4 text-red-500" />
                  「危」字突刺：按下空白鍵（Space）發動識破（踏刀）壓制
                </p>
                <p className="flex items-center justify-center gap-2">
                  <Swords className="w-4 h-4 text-rose-500" />
                  體幹崩潰：直擊失衡殺點發動「忍殺」處決
                </p>
              </div>

              <button
                type="button"
                className="py-3 px-8 rounded-lg bg-gradient-to-r from-[#942718] to-[#b83120] border border-[#ff6e52] text-[#fff1e8] font-bold text-base sm:text-lg tracking-widest shadow-[0_0_25px_rgba(255,60,0,0.5)] animate-pulse"
              >
                【 點 擊 拔 刀 開 戰 】
              </button>
            </div>
          )}

          {/* Victory or Defeat Modal */}
          {gameResult.showModal && (
            <VictoryDefeatModal
              won={gameResult.won}
              stats={gameResult.stats}
              mode={mode}
              onRestart={() => startGame(mode)}
              onChangeMode={(newMode) => startGame(newMode)}
            />
          )}

          {/* Instructions Modal */}
          <InstructionsModal
            isOpen={showInstructions}
            onClose={() => setShowInstructions(false)}
          />
        </div>
      </main>

      {/* Bottom Controls Legend Panel */}
      <footer className="w-full max-w-5xl px-4 py-2 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-[#9c8975] border-t border-[#261b16]/60">
        <div className="flex items-center gap-1.5">
          <kbd className="px-2 py-0.5 bg-[#211714] border border-[#593d2c] rounded text-[#ebd8bf] font-bold">
            J
          </kbd>
          <span>/ 左鍵 斬擊・忍殺</span>
        </div>

        <div className="flex items-center gap-1.5">
          <kbd className="px-2 py-0.5 bg-[#211714] border border-[#593d2c] rounded text-[#ebd8bf] font-bold">
            K
          </kbd>
          <span>/ 右鍵 彈刀・防禦</span>
        </div>

        <div className="flex items-center gap-1.5">
          <kbd className="px-2 py-0.5 bg-[#211714] border border-[#593d2c] rounded text-[#ebd8bf] font-bold">
            空白鍵 Space
          </kbd>
          <span>識破踏刀 (Mikiri)</span>
        </div>

        <div className="flex items-center gap-1.5">
          <kbd className="px-2 py-0.5 bg-[#211714] border border-[#593d2c] rounded text-[#ebd8bf] font-bold">
            A / D
          </kbd>
          <span>左右墊步移位</span>
        </div>

        <div className="flex items-center gap-1.5">
          <kbd className="px-2 py-0.5 bg-[#211714] border border-[#593d2c] rounded text-[#ebd8bf] font-bold">
            E
          </kbd>
          <span>傷藥葫蘆飲用</span>
        </div>
      </footer>
    </div>
  );
};
