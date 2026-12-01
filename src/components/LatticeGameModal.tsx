import { useCallback, useEffect, useMemo, useState } from 'react';
import { Lightbulb, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { soundFx } from '../utils/soundFx';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'VICTORY';
type Difficulty = 'studio' | 'system' | 'architect';
type Direction = 0 | 1 | 2 | 3; // 0: North, 1: East, 2: South, 3: West
type TileRole = 'normal' | 'source' | 'terminal';

interface TileData {
  row: number;
  col: number;
  basePorts: Direction[]; // Ports at rotation 0
  rotationSteps: number; // 0..3 logical rotation
  visualAngle: number; // Cumulative degrees for smooth clockwise CSS rotation
  solutionSteps: number; // Target rotation for hint reference
  role: TileRole;
  locked: boolean;
}

interface LatticeGameModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; size: number; terminals: number; parOffset: number }
> = {
  studio: { label: '4×4 Studio', size: 4, terminals: 2, parOffset: 2 },
  system: { label: '5×5 System', size: 5, terminals: 3, parOffset: 3 },
  architect: { label: '6×6 Architect', size: 6, terminals: 3, parOffset: 4 },
};

const DIR_DELTAS: Record<Direction, [number, number]> = {
  0: [-1, 0],
  1: [0, 1],
  2: [1, 0],
  3: [0, -1],
};

function oppositeDir(dir: Direction): Direction {
  return ((dir + 2) % 4) as Direction;
}

function rotatePorts(ports: Direction[], steps: number): Direction[] {
  const normalized = ((steps % 4) + 4) % 4;
  return ports.map((p) => ((p + normalized) % 4) as Direction);
}

function normalizePattern(dirs: Direction[]): { basePorts: Direction[]; solutionSteps: number } {
  const unique = Array.from(new Set(dirs)).sort((a, b) => a - b);
  if (unique.length === 0) return { basePorts: [], solutionSteps: 0 };
  if (unique.length === 1) {
    // Endpoint: base points North (0)
    return { basePorts: [0], solutionSteps: unique[0] };
  }
  if (unique.length === 2) {
    const [a, b] = unique;
    if ((b - a + 4) % 4 === 2) {
      // Straight line: base is North-South [0, 2]
      return { basePorts: [0, 2], solutionSteps: a % 2 };
    }
    // Corner: base is North-East [0, 1]
    for (let s = 0; s < 4; s++) {
      const candidate = rotatePorts([0, 1], s).sort((x, y) => x - y);
      if (candidate[0] === a && candidate[1] === b) {
        return { basePorts: [0, 1], solutionSteps: s };
      }
    }
  }
  if (unique.length === 3) {
    // Tee: base is North-East-West [0, 1, 3] (missing South 2)
    const missing = ([0, 1, 2, 3] as Direction[]).find((d) => !unique.includes(d)) ?? 2;
    const solutionSteps = (missing + 2) % 4;
    return { basePorts: [0, 1, 3], solutionSteps };
  }
  return { basePorts: [0, 1, 2, 3], solutionSteps: 0 };
}

function generatePuzzle(difficulty: Difficulty, levelNum: number): { grid: TileData[][]; par: number } {
  const { size, terminals: terminalCount, parOffset } = DIFFICULTY_META[difficulty];

  // Build deterministic-feeling randomized spanning tree using randomized DFS
  const adj: Set<Direction>[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => new Set<Direction>())
  );
  const visited = Array.from({ length: size }, () => Array(size).fill(false));

  const stack: [number, number][] = [[0, 0]];
  visited[0][0] = true;

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const neighbors: { nr: number; nc: number; dir: Direction }[] = [];
    for (const dir of [0, 1, 2, 3] as Direction[]) {
      const [dr, dc] = DIR_DELTAS[dir];
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && !visited[nr][nc]) {
        neighbors.push({ nr, nc, dir });
      }
    }
    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
      adj[r][c].add(pick.dir);
      adj[pick.nr][pick.nc].add(oppositeDir(pick.dir));
      visited[pick.nr][pick.nc] = true;
      stack.push([pick.nr, pick.nc]);
    }
  }

  // Pick source near top-left and terminals at far leaf or perimeter nodes
  const sourceCoord: [number, number] = [0, 0];
  const candidateTerminals: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (r === 0 && c === 0) continue;
      if (r + c >= size - 1) {
        candidateTerminals.push([r, c]);
      }
    }
  }
  candidateTerminals.sort((a, b) => {
    const degA = adj[a[0]][a[1]].size;
    const degB = adj[b[0]][b[1]].size;
    if (degA !== degB) return degA - degB;
    return b[0] + b[1] - (a[0] + a[1]);
  });

  const terminalSet = new Set<string>();
  for (let i = 0; i < Math.min(terminalCount, candidateTerminals.length); i++) {
    terminalSet.add(`${candidateTerminals[i][0]},${candidateTerminals[i][1]}`);
  }

  let requiredRotations = 0;
  const grid: TileData[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (__, c) => {
      const isSource = r === sourceCoord[0] && c === sourceCoord[1];
      const isTerminal = terminalSet.has(`${r},${c}`);
      const role: TileRole = isSource ? 'source' : isTerminal ? 'terminal' : 'normal';
      const dirs = Array.from(adj[r][c]);
      const { basePorts, solutionSteps } = normalizePattern(dirs);

      // Scramble non-source, non-cross tiles
      const isSymCross = basePorts.length === 4;
      let startSteps = solutionSteps;
      if (!isSource && !isSymCross && basePorts.length > 0) {
        const offset = 1 + Math.floor(Math.random() * 3);
        startSteps = (solutionSteps + offset) % 4;
        if (basePorts.length === 2 && basePorts[0] === 0 && basePorts[1] === 2) {
          // Straight tile only has 2 distinct orientations
          startSteps = (solutionSteps + 1) % 2;
        }
        if (startSteps !== solutionSteps) {
          requiredRotations += (solutionSteps - startSteps + 4) % 4;
        }
      }

      return {
        row: r,
        col: c,
        basePorts,
        rotationSteps: startSteps,
        visualAngle: startSteps * 90,
        solutionSteps,
        role,
        locked: isSource,
      };
    })
  );

  // Guarantee at least 3 rotations are needed
  if (requiredRotations < 3) {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const t = grid[r][c];
        if (!t.locked && t.basePorts.length > 0 && t.basePorts.length < 4) {
          t.rotationSteps = (t.solutionSteps + 1) % 4;
          t.visualAngle = t.rotationSteps * 90;
          requiredRotations += 1;
        }
      }
    }
  }

  const par = Math.max(4, requiredRotations + parOffset + Math.floor((levelNum - 1) * 0.5));
  return { grid, par };
}

function evaluateConnectivity(grid: TileData[][]): {
  energized: Set<string>;
  connectedTerminals: number;
  totalTerminals: number;
} {
  const size = grid.length;
  const energized = new Set<string>();
  let totalTerminals = 0;
  let connectedTerminals = 0;
  const queue: [number, number][] = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c].role === 'source') {
        energized.add(`${r},${c}`);
        queue.push([r, c]);
      }
      if (grid[r][c].role === 'terminal') {
        totalTerminals++;
      }
    }
  }

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const tile = grid[r][c];
    const openPorts = rotatePorts(tile.basePorts, tile.rotationSteps);

    for (const dir of openPorts) {
      const [dr, dc] = DIR_DELTAS[dir];
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const neighbor = grid[nr][nc];
      const neighborPorts = rotatePorts(neighbor.basePorts, neighbor.rotationSteps);
      if (neighborPorts.includes(oppositeDir(dir))) {
        const key = `${nr},${nc}`;
        if (!energized.has(key)) {
          energized.add(key);
          queue.push([nr, nc]);
        }
      }
    }
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c].role === 'terminal' && energized.has(`${r},${c}`)) {
        connectedTerminals++;
      }
    }
  }

  return { energized, connectedTerminals, totalTerminals };
}

function isTileAligned(tile: TileData): boolean {
  const current = rotatePorts(tile.basePorts, tile.rotationSteps).sort((a, b) => a - b);
  const target = rotatePorts(tile.basePorts, tile.solutionSteps).sort((a, b) => a - b);
  return current.length === target.length && current.every((v, i) => v === target[i]);
}

function TileSvg({ tile, energized }: { tile: TileData; energized: boolean }) {
  const strokeColor = energized ? '#2563EB' : 'currentColor';
  const strokeOpacity = energized ? 1 : 0.34;

  return (
    <svg
      viewBox="0 0 64 64"
      className="w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Conduit arms in local rotation 0 */}
      {tile.basePorts.map((dir) => {
        const [x2, y2] =
          dir === 0 ? [32, 0] : dir === 1 ? [64, 32] : dir === 2 ? [32, 64] : [0, 32];
        return (
          <line
            key={dir}
            x1="32"
            y1="32"
            x2={x2}
            y2={y2}
            stroke={strokeColor}
            strokeOpacity={strokeOpacity}
            strokeWidth={energized ? 6 : 5}
            strokeLinecap="round"
          />
        );
      })}

      {/* Center junction node */}
      {tile.role === 'source' ? (
        <>
          <circle cx="32" cy="32" r="12" fill="#1D4ED8" />
          <circle cx="32" cy="32" r="5" fill="#FAF9F6" />
        </>
      ) : tile.role === 'terminal' ? (
        <>
          <rect
            x="21"
            y="21"
            width="22"
            height="22"
            rx="4"
            fill={energized ? '#1D4ED8' : 'none'}
            stroke={energized ? '#1D4ED8' : 'currentColor'}
            strokeOpacity={energized ? 1 : 0.6}
            strokeWidth="2.5"
          />
          <circle cx="32" cy="32" r="4.5" fill={energized ? '#FAF9F6' : 'currentColor'} fillOpacity={energized ? 1 : 0.55} />
        </>
      ) : (
        <circle
          cx="32"
          cy="32"
          r={tile.basePorts.length > 2 ? 5.5 : 3.5}
          fill={strokeColor}
          fillOpacity={strokeOpacity}
        />
      )}
    </svg>
  );
}

export function LatticeGameModal({ isOpen, onClose }: LatticeGameModalProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('studio');
  const [level, setLevel] = useState(1);
  const [moves, setMoves] = useState(0);
  const [par, setPar] = useState(8);
  const [streak, setStreak] = useState(0);
  const [muted, setMuted] = useState(false);
  const [grid, setGrid] = useState<TileData[][]>([]);
  const [initialSnapshot, setInitialSnapshot] = useState<TileData[][]>([]);
  const [hintCoord, setHintCoord] = useState<string | null>(null);

  const startLevel = useCallback(
    (diff: Difficulty, nextLevel: number) => {
      const { grid: generated, par: nextPar } = generatePuzzle(diff, nextLevel);
      setGrid(generated);
      setInitialSnapshot(generated.map((row) => row.map((cell) => ({ ...cell }))));
      setPar(nextPar);
      setMoves(0);
      setHintCoord(null);
      setGameState('PLAYING');
    },
    []
  );

  const resetCurrentBoard = useCallback(() => {
    if (initialSnapshot.length === 0) return;
    soundFx.playResetClick();
    setGrid(initialSnapshot.map((row) => row.map((cell) => ({ ...cell }))));
    setMoves(0);
    setHintCoord(null);
  }, [initialSnapshot]);

  const triggerHint = useCallback(() => {
    if (gameState !== 'PLAYING') return;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const tile = grid[r][c];
        if (!tile.locked && !isTileAligned(tile)) {
          setHintCoord(`${r},${c}`);
          soundFx.playHintTone();
          return;
        }
      }
    }
  }, [gameState, grid]);

  const { energized, connectedTerminals, totalTerminals } = useMemo(() => {
    if (grid.length === 0) {
      return { energized: new Set<string>(), connectedTerminals: 0, totalTerminals: 0 };
    }
    return evaluateConnectivity(grid);
  }, [grid]);

  const handleTileClick = useCallback(
    (r: number, c: number) => {
      if (gameState !== 'PLAYING') return;
      const target = grid[r]?.[c];
      if (!target || target.locked) return;

      const nextGrid = grid.map((row, ri) =>
        row.map((cell, ci) =>
          ri === r && ci === c
            ? {
                ...cell,
                rotationSteps: (cell.rotationSteps + 1) % 4,
                visualAngle: cell.visualAngle + 90,
              }
            : cell
        )
      );

      const prevConnected = connectedTerminals;
      const nextEval = evaluateConnectivity(nextGrid);

      setGrid(nextGrid);
      setMoves((m) => m + 1);
      if (hintCoord === `${r},${c}`) {
        setHintCoord(null);
      }

      if (nextEval.totalTerminals > 0 && nextEval.connectedTerminals === nextEval.totalTerminals) {
        soundFx.playVictoryChord();
        setStreak((s) => s + 1);
        setTimeout(() => {
          setGameState('VICTORY');
        }, 220);
      } else if (nextEval.connectedTerminals > prevConnected) {
        soundFx.playCircuitConnect();
      } else {
        soundFx.playRotateTick();
      }
    },
    [connectedTerminals, gameState, grid, hintCoord]
  );

  // Keyboard shortcuts strictly scoped when modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (gameState === 'PLAYING') {
          setGameState('PAUSED');
        } else if (gameState === 'PAUSED') {
          setGameState('PLAYING');
        } else {
          onClose();
        }
        return;
      }

      if (gameState === 'TITLE_MENU' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        setLevel(1);
        startLevel(difficulty, 1);
        return;
      }

      if (gameState === 'PLAYING') {
        if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          resetCurrentBoard();
        } else if (e.key === 'h' || e.key === 'H') {
          e.preventDefault();
          triggerHint();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, gameState, difficulty, onClose, resetCurrentBoard, startLevel, triggerHint]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFx.setMuted(next);
  };

  if (!isOpen) return null;

  const gridSize = DIFFICULTY_META[difficulty].size;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#FAF9F6] dark:bg-[#0A0A0B] text-[#141413] dark:text-[#F4F3EF] select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Lattice Spatial Grid Game"
    >
      {/* TITLE SCREEN */}
      {gameState === 'TITLE_MENU' && (
        <div className="relative flex-1 flex flex-col items-center justify-center p-6 sm:p-10 overflow-y-auto">
          {/* Subtle top-right exit & audio controls */}
          <div className="absolute top-6 right-6 flex items-center gap-3">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="w-10 h-10 flex items-center justify-center rounded-lg border border-[#E4E1DA] dark:border-[#27272C] hover:bg-[#EFECE4] dark:hover:bg-[#17171C] transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-[#E4E1DA] dark:border-[#27272C] hover:bg-[#EFECE4] dark:hover:bg-[#17171C] transition-colors whitespace-nowrap shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              Exit to Portfolio
            </button>
          </div>

          <div className="w-full max-w-xl flex flex-col items-center text-center space-y-8">
            {/* Bespoke SVG Title Lockup */}
            <div className="space-y-4">
              <svg
                viewBox="0 0 320 72"
                className="w-64 sm:w-80 mx-auto text-[#141413] dark:text-[#F4F3EF]"
                fill="none"
                aria-label="Lattice"
              >
                <rect x="6" y="12" width="48" height="48" rx="8" stroke="currentColor" strokeWidth="2.5" />
                <path d="M30 12 V36 H54" stroke="#1D4ED8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="30" cy="36" r="5" fill="#1D4ED8" />
                <text
                  x="74"
                  y="48"
                  fill="currentColor"
                  fontFamily="Bricolage Grotesque, sans-serif"
                  fontSize="40"
                  fontWeight="700"
                  letterSpacing="-0.03em"
                >
                  LATTICE
                </text>
              </svg>
              <p className="text-sm sm:text-base text-[#5C5A55] dark:text-[#9A9892] max-w-md mx-auto">
                Rotate architectural conduits to energize every terminal from the cobalt source node.
              </p>
            </div>

            {/* Difficulty segmented control */}
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFECE4] dark:bg-[#16161A] border border-[#E4E1DA] dark:border-[#27272C]">
              {(Object.keys(DIFFICULTY_META) as Difficulty[]).map((key) => {
                const active = difficulty === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDifficulty(key)}
                    className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#FFFFFF] dark:bg-[#232329] text-[#141413] dark:text-[#F4F3EF] shadow-xs'
                        : 'text-[#5C5A55] dark:text-[#9A9892] hover:text-[#141413] dark:hover:text-[#F4F3EF]'
                    }`}
                  >
                    {DIFFICULTY_META[key].label}
                  </button>
                );
              })}
            </div>

            {/* Primary Start CTA */}
            <button
              type="button"
              onClick={() => {
                setLevel(1);
                startLevel(difficulty, 1);
              }}
              className="inline-flex items-center gap-2.5 px-8 py-3.5 text-sm font-semibold rounded-xl bg-[#1D4ED8] text-white hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <Play className="w-4 h-4" />
              Start Game
            </button>

            {/* Single flat control hint line */}
            <p className="text-xs font-mono-tabular text-[#5C5A55] dark:text-[#9A9892]">
              Click / Tap Rotate · R Reset · H Hint · Enter Start · Esc Exit
            </p>
          </div>
        </div>
      )}

      {/* ACTIVE PLAY & OVERLAYS */}
      {gameState !== 'TITLE_MENU' && (
        <div className="relative flex-1 flex flex-col justify-between p-4 sm:p-6 md:p-8 overflow-hidden">
          {/* Perimeter HUD (unobtrusive top bar, <= 12% height) */}
          <div className="w-full max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-5 sm:gap-7 font-mono-tabular text-xs sm:text-sm">
              <div>
                <span className="text-[#5C5A55] dark:text-[#9A9892] mr-1.5">Level</span>
                <span className="font-semibold">{level}</span>
              </div>
              <div>
                <span className="text-[#5C5A55] dark:text-[#9A9892] mr-1.5">Moves</span>
                <span className="font-semibold">{moves}</span>
                <span className="text-[#5C5A55] dark:text-[#9A9892]"> / {par} Par</span>
              </div>
              <div>
                <span className="text-[#5C5A55] dark:text-[#9A9892] mr-1.5">Nodes</span>
                <span className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                  {connectedTerminals}/{totalTerminals}
                </span>
              </div>
              {streak > 0 && (
                <div className="hidden sm:block">
                  <span className="text-[#5C5A55] dark:text-[#9A9892] mr-1.5">Solved</span>
                  <span className="font-semibold">{streak}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={triggerHint}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#E4E1DA] dark:border-[#27272C] hover:bg-[#EFECE4] dark:hover:bg-[#17171C] transition-colors whitespace-nowrap shrink-0"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Hint
              </button>
              <button
                type="button"
                onClick={resetCurrentBoard}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#E4E1DA] dark:border-[#27272C] hover:bg-[#EFECE4] dark:hover:bg-[#17171C] transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#E4E1DA] dark:border-[#27272C] hover:bg-[#EFECE4] dark:hover:bg-[#17171C] transition-colors"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setGameState('PAUSED')}
                aria-label="Pause game"
                className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#E4E1DA] dark:border-[#27272C] hover:bg-[#EFECE4] dark:hover:bg-[#17171C] transition-colors"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Central Unobstructed Playfield (>= 85% clear space) */}
          <div className="flex-1 flex flex-col items-center justify-center py-4">
            <div
              className="grid gap-1.5 sm:gap-2 p-3 sm:p-4 rounded-2xl bg-[#EFECE4] dark:bg-[#141418] border border-[#E4E1DA] dark:border-[#27272C]"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                width: `min(84vw, ${gridSize === 4 ? '380px' : gridSize === 5 ? '440px' : '490px'})`,
                aspectRatio: '1 / 1',
              }}
            >
              {grid.map((row, r) =>
                row.map((tile, c) => {
                  const key = `${r},${c}`;
                  const isEnergized = energized.has(key);
                  const isHinted = hintCoord === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={tile.locked}
                      onClick={() => handleTileClick(r, c)}
                      aria-label={`Row ${r + 1} Column ${c + 1}${tile.locked ? ' source locked' : ' rotate conduit'}`}
                      className={`relative min-w-[44px] min-h-[44px] w-full h-full rounded-lg border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D4ED8] ${
                        isEnergized
                          ? 'bg-[#FFFFFF] dark:bg-[#1E222E] border-[#1D4ED8]/45 dark:border-[#3B82F6]/50'
                          : 'bg-[#FAF9F6] dark:bg-[#1A1A20] border-[#E4E1DA] dark:border-[#27272C]'
                      } ${
                        tile.locked
                          ? 'cursor-default'
                          : 'cursor-pointer hover:border-[#1D4ED8] dark:hover:border-[#60A5FA]'
                      } ${isHinted ? 'ring-2 ring-[#F59E0B] ring-offset-1 ring-offset-[#EFECE4] dark:ring-offset-[#141418]' : ''}`}
                    >
                      <div
                        className="w-full h-full transition-transform duration-150 ease-out"
                        style={{ transform: `rotate(${tile.visualAngle}deg)` }}
                      >
                        <TileSvg tile={tile} energized={isEnergized} />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Single flat footer hint line */}
          <div className="text-center text-xs font-mono-tabular text-[#5C5A55] dark:text-[#9A9892]">
            {hintCoord
              ? 'Hint: Rotate the highlighted amber conduit tile'
              : `${DIFFICULTY_META[difficulty].label} · Click any tile to rotate 90° · Esc Pause`}
          </div>

          {/* PAUSE MODAL */}
          {gameState === 'PAUSED' && (
            <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/45 p-6">
              <div className="w-full max-w-sm rounded-2xl bg-[#FAF9F6] dark:bg-[#141418] border border-[#E4E1DA] dark:border-[#27272C] p-6 sm:p-8 text-center space-y-6 shadow-xl">
                <div className="space-y-1">
                  <h3 className="text-2xl font-semibold tracking-tight">Paused</h3>
                  <p className="text-xs font-mono-tabular text-[#5C5A55] dark:text-[#9A9892]">
                    Level {level} · {moves} Moves
                  </p>
                </div>
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => setGameState('PLAYING')}
                    className="w-full py-2.5 px-4 text-sm font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetCurrentBoard();
                      setGameState('PLAYING');
                    }}
                    className="w-full py-2.5 px-4 text-sm font-medium rounded-lg border border-[#E4E1DA] dark:border-[#27272C] hover:bg-[#EFECE4] dark:hover:bg-[#1E1E24] transition-colors"
                  >
                    Restart Level
                  </button>
                  <button
                    type="button"
                    onClick={() => setGameState('TITLE_MENU')}
                    className="w-full py-2.5 px-4 text-sm font-medium rounded-lg border border-[#E4E1DA] dark:border-[#27272C] hover:bg-[#EFECE4] dark:hover:bg-[#1E1E24] transition-colors"
                  >
                    Title Screen
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2 px-4 text-xs font-medium text-[#5C5A55] dark:text-[#9A9892] hover:text-[#141413] dark:hover:text-[#F4F3EF] transition-colors"
                  >
                    Return to Portfolio
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* VICTORY MODAL */}
          {gameState === 'VICTORY' && (
            <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/45 p-6">
              <div className="w-full max-w-sm rounded-2xl bg-[#FAF9F6] dark:bg-[#141418] border border-[#E4E1DA] dark:border-[#27272C] p-6 sm:p-8 text-center space-y-6 shadow-xl">
                <div className="space-y-1.5">
                  <div className="text-xs font-mono-tabular text-[#1D4ED8] dark:text-[#60A5FA]">
                    Circuit Complete
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight">Level {level} Cleared</h3>
                  <p className="text-sm text-[#5C5A55] dark:text-[#9A9892]">
                    {moves <= par
                      ? 'Optimal alignment within move par.'
                      : 'All target terminals energized.'}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 py-4 border-y border-[#E4E1DA] dark:border-[#27272C] font-mono-tabular">
                  <div>
                    <div className="text-lg font-semibold">{moves}</div>
                    <div className="text-[11px] text-[#5C5A55] dark:text-[#9A9892]">Moves</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold">{par}</div>
                    <div className="text-[11px] text-[#5C5A55] dark:text-[#9A9892]">Par</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold">{streak}</div>
                    <div className="text-[11px] text-[#5C5A55] dark:text-[#9A9892]">Cleared</div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = level + 1;
                      setLevel(next);
                      startLevel(difficulty, next);
                    }}
                    className="w-full py-2.5 px-4 text-sm font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
                  >
                    Next Level
                  </button>
                  <button
                    type="button"
                    onClick={() => startLevel(difficulty, level)}
                    className="w-full py-2.5 px-4 text-sm font-medium rounded-lg border border-[#E4E1DA] dark:border-[#27272C] hover:bg-[#EFECE4] dark:hover:bg-[#1E1E24] transition-colors"
                  >
                    Play Again
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2 px-4 text-xs font-medium text-[#5C5A55] dark:text-[#9A9892] hover:text-[#141413] dark:hover:text-[#F4F3EF] transition-colors"
                  >
                    Return to Portfolio
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
