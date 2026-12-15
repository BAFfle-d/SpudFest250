import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, Sparkles } from 'lucide-react';
import {
  calculateLevelTokenReward,
  getCountingRoundsForLevel,
  type CountingRound,
} from '../../game/arcadeLogic';
import type { AvatarId, CustomSpritesMap, MiniGameDef } from '../../types/arcade';
import { soundManager } from '../../utils/sound';
import { GameShell } from '../GameShell';

interface CountTatersGameProps {
  game: MiniGameDef;
  level: number;
  selectedAvatar: AvatarId;
  customSprites: CustomSpritesMap;
  onComplete: (tokensEarned: number) => void;
  onExit: () => void;
  onNextLevel: () => void;
}

const INK = '#111827';
const BOT_COLORS = ['#FACC15', '#3B82F6', '#EF4444', '#22C55E', '#9333EA', '#F97316'];

export const CountTatersGame: React.FC<CountTatersGameProps> = ({
  game,
  level,
  selectedAvatar,
  customSprites,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const [rounds, setRounds] = useState<CountingRound[]>(() => getCountingRoundsForLevel(level));
  const [roundIdx, setRoundIdx] = useState(0);
  const [tappedIndices, setTappedIndices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'good' | 'try_again'>('idle');
  const [victoryData, setVictoryData] = useState<{
    title: string;
    subtitle: string;
    tokensEarned: number;
  } | null>(null);

  const resetGame = useCallback(() => {
    setRounds(getCountingRoundsForLevel(level));
    setRoundIdx(0);
    setTappedIndices([]);
    setFeedback('idle');
    setVictoryData(null);
  }, [level]);

  useEffect(() => {
    resetGame();
  }, [level, resetGame]);

  const current = rounds[roundIdx] ?? rounds[0];

  const handleToggleBotCount = (idx: number) => {
    if (feedback === 'good') return;
    soundManager.playPop();
    setTappedIndices((prev) =>
      prev.includes(idx) ? prev : [...prev, idx]
    );
  };

  const handlePickAnswer = (choice: number) => {
    if (victoryData || feedback === 'good') return;
    if (choice === current.answer) {
      soundManager.playChime();
      setFeedback('good');
      setTimeout(() => {
        if (roundIdx + 1 >= rounds.length) {
          const earned = calculateLevelTokenReward(4, level, selectedAvatar, 'count_taters');
          soundManager.playFanfare();
          setVictoryData({
            title: 'Counting Champ, Robotater!',
            subtitle: `You solved all ${rounds.length} math puzzles on Level ${level}!`,
            tokensEarned: earned,
          });
          onComplete(earned);
        } else {
          setRoundIdx((r) => r + 1);
          setTappedIndices([]);
          setFeedback('idle');
        }
      }, 700);
    } else {
      soundManager.playBounce();
      setFeedback('try_again');
      setTimeout(() => setFeedback('idle'), 550);
    }
  };

  return (
    <GameShell
      game={game}
      level={level}
      selectedAvatar={selectedAvatar}
      customSprites={customSprites}
      scoreLabel={`Puzzle: ${Math.min(roundIdx + 1, rounds.length)} / ${rounds.length}`}
      victoryData={victoryData}
      onExitToTown={onExit}
      onPlayAgain={resetGame}
      onNextLevel={onNextLevel}
    >
      <div className="p-4 sm:p-6 bg-white flex flex-col gap-4">
        {/* Prompt Banner */}
        <div className="bg-emerald-50 ink-border-sm rounded-2xl px-4 py-3 text-center">
          <h2 className="font-display font-bold text-lg sm:text-2xl text-gray-900">
            {current.prompt}
          </h2>
        </div>

        {/* Interactive Visual Stage (Coloring-Book Paper + Colorful Characters) */}
        <div className="bg-white ink-border-sm rounded-3xl p-4 sm:p-5 flex flex-col items-center justify-center gap-4 min-h-[240px]">
          {current.kind === 'count_taters' && current.countTotal !== undefined && (
            <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-6">
              <div className="flex flex-wrap items-center justify-center gap-3 max-w-lg">
                {Array.from({ length: current.countTotal }).map((_, idx) => {
                  const tapOrder = tappedIndices.indexOf(idx);
                  const isCounted = tapOrder !== -1;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleToggleBotCount(idx)}
                      className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl ink-btn p-1.5 cursor-pointer transition-transform ${
                        isCounted ? 'bg-yellow-200 scale-105' : 'bg-gray-50 hover:bg-yellow-50'
                      }`}
                      aria-label={`Count Potato Bot ${idx + 1}`}
                    >
                      <MiniPotatoBotSvg color={BOT_COLORS[idx % BOT_COLORS.length]} />
                      {isCounted && (
                        <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-emerald-400 ink-border-sm font-display font-bold text-xs text-gray-900 flex items-center justify-center">
                          {tapOrder + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Guided Copy-the-Number Shape Pad */}
              <NumberShapePad numberToTrace={current.answer} key={`pad-${roundIdx}-${current.answer}`} />
            </div>
          )}

          {current.kind === 'before_after' && current.sequence && (
            <div className="flex items-center justify-center gap-3 sm:gap-5 flex-wrap py-4">
              {current.sequence.map((num, idx) => (
                <div
                  key={idx}
                  className={`w-20 h-24 sm:w-24 sm:h-28 rounded-3xl ink-border flex flex-col items-center justify-center ${
                    num === null ? 'bg-yellow-200' : 'bg-blue-100'
                  }`}
                >
                  <span className="font-display font-bold text-3xl sm:text-4xl text-gray-900 tabular-nums">
                    {num === null ? (feedback === 'good' ? current.answer : '?') : num}
                  </span>
                </div>
              ))}
            </div>
          )}

          {current.kind === 'clock_hour' && current.clockHour !== undefined && (
            <div className="py-2">
              <TownHallClockSvg hour={current.clockHour} />
            </div>
          )}

          {current.kind === 'dozen_crate' && current.crateCount !== undefined && (
            <div className="bg-amber-50 ink-border rounded-3xl p-4">
              <div className="text-center font-display font-bold text-xs text-gray-700 mb-2">
                12-Slot Dozen Crate
              </div>
              <div className="grid grid-cols-6 gap-2 sm:gap-3">
                {Array.from({ length: 12 }).map((_, idx) => {
                  const hasSpud = idx < (current.crateCount ?? 0);
                  return (
                    <div
                      key={idx}
                      className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-white ink-border-sm flex items-center justify-center p-1"
                    >
                      {hasSpud && <MiniPotatoBotSvg color="#FACC15" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {current.kind === 'number_line' && current.lineStart !== undefined && (
            <NumberLineSvg
              start={current.lineStart}
              hop={current.lineHop ?? 0}
              target={current.lineTarget ?? 0}
              revealed={feedback === 'good'}
            />
          )}

          {current.kind === 'word_problem' && (
            <div className="w-full flex flex-col items-center gap-4">
              {/* Illustrated Storybook Scene (B&W Tree/Hill + Vibrant Nanobots/Potato Bots) */}
              <div className="w-full max-w-2xl bg-white ink-border-sm rounded-2xl p-3 flex flex-wrap items-center justify-center gap-3">
                {Array.from({ length: current.storyStart ?? 0 }).map((_, idx) => {
                  const delta = current.storyDelta ?? 0;
                  const fliesAway = delta < 0 && idx >= (current.storyStart ?? 0) + delta;
                  return (
                    <div
                      key={idx}
                      className={`w-14 h-14 rounded-2xl ink-border-sm p-1 flex items-center justify-center transition-opacity ${
                        fliesAway ? 'bg-gray-100 opacity-35' : 'bg-cyan-100'
                      }`}
                    >
                      {current.storySubject === 'nanobots' ? (
                        <MiniNanobotSvg />
                      ) : (
                        <MiniPotatoBotSvg color="#FACC15" />
                      )}
                    </div>
                  );
                })}
                {(current.storyDelta ?? 0) > 0 &&
                  Array.from({ length: current.storyDelta ?? 0 }).map((_, idx) => (
                    <div
                      key={`add-${idx}`}
                      className="w-14 h-14 rounded-2xl bg-emerald-200 ink-border-sm p-1 flex items-center justify-center"
                    >
                      <MiniPotatoBotSvg color="#22C55E" />
                    </div>
                  ))}
              </div>
              <NumberLineSvg
                start={current.lineStart ?? 0}
                hop={current.lineHop ?? 0}
                target={current.lineTarget ?? 0}
                revealed={feedback === 'good'}
              />
            </div>
          )}

          {current.kind === 'compare_group' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
              {[current.compareLeft ?? 0, current.compareRight ?? 0].map((count, gIdx) => (
                <button
                  key={gIdx}
                  type="button"
                  onClick={() => handlePickAnswer(count)}
                  className="ink-btn bg-yellow-50 hover:bg-yellow-200 rounded-3xl p-4 flex flex-col items-center gap-3 cursor-pointer"
                  aria-label={`Group with ${count} Potato Bots`}
                >
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {Array.from({ length: count }).map((_, i) => (
                      <div key={i} className="w-10 h-10">
                        <MiniPotatoBotSvg color={gIdx === 0 ? '#FACC15' : '#3B82F6'} />
                      </div>
                    ))}
                  </div>
                  <span className="font-display font-bold text-2xl text-gray-900">
                    {count}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Feedback Line */}
        <div className="h-6 text-center font-display font-bold text-base">
          {feedback === 'good' && (
            <span className="text-emerald-700 inline-flex items-center gap-1">
              <Sparkles className="w-4 h-4" /> Awesome counting! {current.answer}!
            </span>
          )}
          {feedback === 'try_again' && (
            <span className="text-amber-700">Good try! Let&apos;s count together and pick again!</span>
          )}
        </div>

        {/* Big Kid-Friendly Number Choice Buttons */}
        {current.kind !== 'compare_group' && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {current.choices.map((choice) => (
              <button
                key={choice}
                type="button"
                disabled={feedback === 'good'}
                onClick={() => handlePickAnswer(choice)}
                className="min-w-20 h-16 px-5 ink-btn bg-yellow-300 hover:bg-yellow-400 rounded-2xl font-display font-bold text-2xl sm:text-3xl text-gray-900 cursor-pointer tabular-nums"
                aria-label={`Choose number ${choice}`}
              >
                {current.kind === 'clock_hour' ? `${choice} o'clock` : choice}
              </button>
            ))}
          </div>
        )}
      </div>
    </GameShell>
  );
};

const NumberShapePad: React.FC<{ numberToTrace: number }> = ({ numberToTrace }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const drawGuide = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.font = '700 84px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#9CA3AF';
    ctx.strokeText(String(numberToTrace), canvas.width / 2, canvas.height / 2 + 4);
    ctx.restore();
  }, [numberToTrace]);

  useEffect(() => {
    drawGuide();
  }, [drawGuide]);

  const drawPoint = (e: React.PointerEvent<HTMLCanvasElement>, start: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    ctx.strokeStyle = '#9333EA';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (start) {
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  return (
    <div className="bg-purple-50 ink-border-sm rounded-2xl p-2.5 flex flex-col items-center gap-1.5 shrink-0">
      <div className="text-[11px] font-extrabold text-purple-800">
        Trace the Shape!
      </div>
      <canvas
        ref={canvasRef}
        width={130}
        height={110}
        onPointerDown={(e) => {
          drawingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          drawPoint(e, true);
        }}
        onPointerMove={(e) => {
          if (drawingRef.current) drawPoint(e, false);
        }}
        onPointerUp={() => {
          drawingRef.current = false;
        }}
        onPointerCancel={() => {
          drawingRef.current = false;
        }}
        className="rounded-xl ink-border-sm bg-white touch-none cursor-crosshair block"
      />
      <button
        type="button"
        onClick={drawGuide}
        className="ink-btn bg-white hover:bg-gray-100 rounded-lg px-2 py-0.5 text-[11px] font-bold text-gray-800 inline-flex items-center gap-1 cursor-pointer"
      >
        <Eraser className="w-3 h-3" /> Clear
      </button>
    </div>
  );
};

const TownHallClockSvg: React.FC<{ hour: number }> = ({ hour }) => {
  const angle = ((hour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const hx = 100 + Math.cos(angle) * 42;
  const hy = 100 + Math.sin(angle) * 42;

  return (
    <svg viewBox="0 0 200 200" className="w-44 h-44 sm:w-48 sm:h-48">
      <circle cx="100" cy="100" r="88" fill="#FEF9C3" stroke={INK} strokeWidth="5" />
      <circle cx="100" cy="100" r="76" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
      {Array.from({ length: 12 }).map((_, i) => {
        const num = i === 0 ? 12 : i;
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const tx = 100 + Math.cos(a) * 60;
        const ty = 100 + Math.sin(a) * 60;
        return (
          <text
            key={num}
            x={tx}
            y={ty + 5}
            textAnchor="middle"
            fontFamily="Fredoka, sans-serif"
            fontWeight="700"
            fontSize="15"
            fill={INK}
          >
            {num}
          </text>
        );
      })}
      {/* Long Minute Hand pointing at 12 */}
      <line x1="100" y1="100" x2="100" y2="38" stroke="#3B82F6" strokeWidth="5" strokeLinecap="round" />
      {/* Short Hour Hand */}
      <line x1="100" y1="100" x2={hx} y2={hy} stroke="#9333EA" strokeWidth="7" strokeLinecap="round" />
      <circle cx="100" cy="100" r="7" fill="#FACC15" stroke={INK} strokeWidth="3" />
    </svg>
  );
};

const NumberLineSvg: React.FC<{
  start: number;
  hop: number;
  target: number;
  revealed: boolean;
}> = ({ start, hop, target, revealed }) => {
  const xFor = (n: number) => 36 + (n / 12) * 728;
  const sx = xFor(start);
  const tx = xFor(target);
  const midX = (sx + tx) / 2;

  return (
    <svg viewBox="0 0 800 130" className="w-full max-w-3xl h-28 bg-white ink-border-sm rounded-2xl">
      {/* Main Line 0..12 */}
      <line x1="24" y1="84" x2="776" y2="84" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      {Array.from({ length: 13 }).map((_, n) => {
        const x = xFor(n);
        const isStart = n === start;
        const isTarget = n === target;
        return (
          <g key={n}>
            <line x1={x} y1="72" x2={x} y2="96" stroke={INK} strokeWidth="3.5" />
            <text
              x={x}
              y="118"
              textAnchor="middle"
              fontFamily="Fredoka, sans-serif"
              fontWeight="700"
              fontSize="17"
              fill={isTarget && revealed ? '#9333EA' : INK}
            >
              {isTarget && !revealed && hop !== 0 ? '?' : n}
            </text>
            {isStart && (
              <circle cx={x} cy="84" r="9" fill="#3B82F6" stroke={INK} strokeWidth="2.5" />
            )}
            {isTarget && (
              <circle cx={x} cy="84" r="10" fill={revealed ? '#22C55E' : '#FACC15'} stroke={INK} strokeWidth="3" />
            )}
          </g>
        );
      })}
      {hop !== 0 && (
        <path
          d={`M ${sx} 72 Q ${midX} 16 ${tx} 70`}
          fill="none"
          stroke={hop > 0 ? '#22C55E' : '#EF4444'}
          strokeWidth="4"
          strokeDasharray="8 6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};

const MiniPotatoBotSvg: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 64 64" className="w-full h-full">
    <ellipse cx="32" cy="34" rx="22" ry="20" fill={color} stroke={INK} strokeWidth="3.5" />
    <rect x="18" y="24" width="28" height="16" rx="5" fill="#22D3EE" stroke={INK} strokeWidth="2.5" />
    <circle cx="26" cy="31" r="2.2" fill={INK} />
    <circle cx="38" cy="31" r="2.2" fill={INK} />
    <path d="M27 36 Q32 40 37 36" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const MiniNanobotSvg: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full">
    <ellipse cx="22" cy="20" rx="10" ry="5" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
    <ellipse cx="42" cy="20" rx="10" ry="5" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
    <circle cx="32" cy="36" r="15" fill="#38BDF8" stroke={INK} strokeWidth="3.5" />
    <circle cx="27" cy="34" r="2.5" fill={INK} />
    <circle cx="37" cy="34" r="2.5" fill={INK} />
    <path d="M27 41 Q32 45 37 41" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);
