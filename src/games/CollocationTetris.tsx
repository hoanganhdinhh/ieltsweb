import React, { useState, useEffect, useRef, useCallback } from 'react';
import { db } from '../firebase';
import { seedQuestions } from './datagames/CollocationTetris';
import { collection, getDocs } from 'firebase/firestore';
import { Trophy, Play, RotateCcw, ArrowLeft, ArrowRight, ArrowDown } from 'lucide-react';

// Define the structure of the collocation data
interface CollocationData {
  adjectiveOrVerb: string;
  type: 'Adj' | 'Verb';
  meaning: string;
}

interface NounColumn {
  id: string;
  noun: string;
  matches: CollocationData[];
}

// Randomly select a block from the collocation data
const getRandomBlock = (nounColumns: NounColumn[]): CollocationData & { currentColumn: number; yPos: number } => {
  if (nounColumns.length === 0) {
    throw new Error('Collocation Tetris has no noun columns.');
  }

  const randomColumn = nounColumns[Math.floor(Math.random() * nounColumns.length)];
  const randomMatch = randomColumn.matches[Math.floor(Math.random() * randomColumn.matches.length)];
  return {
    ...randomMatch,
    currentColumn: Math.floor(Math.random() * nounColumns.length), // Vi tri cot xuat phat random
    yPos: 0 // Start from top of the game area 
  };
};

export default function CollocationTetris() {
  const [nounColumns, setNounColumns] = useState<NounColumn[]>([]);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [currentBlock, setCurrentBlock] = useState<ReturnType<typeof getRandomBlock> | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; isCorrect: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  
  // save lich su cac tu da xep correct de display o day cot
  const [stackedBlocks, setStackedBlocks] = useState<Record<string, CollocationData[]>>({});

  const gameLoopRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentBlockRef = useRef<ReturnType<typeof getRandomBlock> | null>(null);
  const MAX_Y = 70; // Gioi han chieu cao roi (tinh bang % cua khung game)
  const STEP_Y = 5;  // Toc do roi new buoc

  useEffect(() => {
    const initGame = async () => {
      try {
        await seedQuestions();
        const snapshot = await getDocs(collection(db, 'CollocationTetrisGame'));
        const uniqueColumns = new Map<string, NounColumn>();

        snapshot.docs.forEach((column) => {
          const data = column.data();
          const noun = String(data.noun || '').toUpperCase();
          let columnId = String(data.id || '').toLowerCase();
          if (!columnId) {
            if (noun.includes('ISSUE') || noun.includes('PROBLEM')) columnId = 'issue';
            else if (noun.includes('CHANGE') || noun.includes('EFFECT')) columnId = 'change';
            else if (noun.includes('EVIDENCE') || noun.includes('DATA')) columnId = 'evidence';
          }

          if (['issue', 'change', 'evidence'].includes(columnId)) {
            uniqueColumns.set(columnId, { ...data, id: columnId } as NounColumn);
          }
        });

        const columnOrder = ['issue', 'change', 'evidence'];
        const data = Array.from(uniqueColumns.values()).sort((first, second) => {
          const firstIndex = columnOrder.indexOf(first.id);
          const secondIndex = columnOrder.indexOf(second.id);
          return (firstIndex === -1 ? 999 : firstIndex) - (secondIndex === -1 ? 999 : secondIndex);
        });

        setNounColumns(data);
        setStackedBlocks(Object.fromEntries(data.map((column) => [column.id, []])));
      } catch (error) {
        console.error('Error loading Collocation Tetris data from Firebase:', error);
        setLoadError('Unable to load Collocation Tetris data from Firebase.');
      } finally {
        setLoading(false);
      }
    };

    initGame();
  }, []);

  useEffect(() => {
    currentBlockRef.current = currentBlock;
  }, [currentBlock]);

  // Handle when a block lands (either correctly or incorrectly)
  const handleBlockLand = useCallback((block: NonNullable<typeof currentBlock>) => {
    const targetColumn = nounColumns[block.currentColumn];
    if (!targetColumn) return;

    const isCorrectMatch = targetColumn.matches.some(m => m.adjectiveOrVerb === block.adjectiveOrVerb);

    if (isCorrectMatch) {
      setScore(prev => prev + 10);
      setStackedBlocks(prev => ({
        ...prev,
        [targetColumn.id]: [...prev[targetColumn.id], block]
      }));
      setHighScore(prev => Math.max(prev, score + 10));
      setFeedback({ message: `correct! +10d: ${block.adjectiveOrVerb} ${targetColumn.noun.split(' ')[0].toLowerCase()}`, isCorrect: true });
      
      // Check game over if the column is full (3 blocks)
      if (stackedBlocks[targetColumn.id].length >= 3) {
        setIsGameOver(true);
        setIsPlaying(false);
      }
    } else {
      setScore(prev => Math.max(0, prev - 5));
      setFeedback({ message: `Incorrect! ${block.adjectiveOrVerb} do not go with ${targetColumn.noun}`, isCorrect: false });
    }

    // Delete notification after 1.5 seconds
    setTimeout(() => setFeedback(null), 1500);

    // Create a new block after the current one lands
    setCurrentBlock(getRandomBlock(nounColumns));
  }, [nounColumns, score, stackedBlocks]);

  // Game loop
  useEffect(() => {
    if (isPlaying && !isGameOver) {
      gameLoopRef.current = setInterval(() => {
        const block = currentBlockRef.current;
        if (!block) return;

        if (block.yPos >= MAX_Y) {
          clearInterval(gameLoopRef.current!);
          currentBlockRef.current = null;
          setCurrentBlock(null);
          handleBlockLand(block);
          return;
        }

        const nextBlock = { ...block, yPos: block.yPos + STEP_Y };
        currentBlockRef.current = nextBlock;
        setCurrentBlock(nextBlock);
      }, 300 - Math.min(score * 2, 150)); // Increase speed as score increases, but cap it at 150ms
    }

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isPlaying, isGameOver, currentBlock, handleBlockLand, score]);

  // Bat su kien you phim tu player
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || !currentBlock) return;

      if (e.key === 'ArrowLeft') {
        setCurrentBlock(prev => prev ? { ...prev, currentColumn: Math.max(0, prev.currentColumn - 1) } : null);
      } else if (e.key === 'ArrowRight') {
        setCurrentBlock(prev => prev ? { ...prev, currentColumn: Math.min(nounColumns.length - 1, prev.currentColumn + 1) } : null);
      } else if (e.key === 'ArrowDown') {
        // Tang toc roi xuong
        setCurrentBlock(prev => prev ? { ...prev, yPos: Math.min(MAX_Y, prev.yPos + 10) } : null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, currentBlock, nounColumns.length]);

  // Khoi dong lai game
  const startGame = () => {
    setScore(0);
    setStackedBlocks(Object.fromEntries(nounColumns.map((column) => [column.id, []])));
    setIsGameOver(false);
    setIsPlaying(true);
    setCurrentBlock(getRandomBlock(nounColumns));
    setFeedback(null);
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">Currently loading data from Firebase...</div>;
  }

  if (loadError || nounColumns.length === 0) {
    return <div className="min-h-screen bg-slate-900 text-red-400 flex items-center justify-center p-6">{loadError || 'No Collocation Tetris data found in Firebase.'}</div>;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white font-sans p-4 select-none">
      {/* Tieu de & score so */}
      <div className="w-full max-w-4xl flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-wider bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent !text-white">
            COLLOCATION TETRIS
          </h1>
          <p className="text-slate-400 text-sm">Practice collocations for IELTS Writing</p>
        </div>

        <div className="flex items-center gap-6 bg-slate-800 px-6 py-3 rounded-xl border border-slate-700 shadow-lg">
          <div className="text-center">
            <span className="text-xs text-slate-400 block uppercase font-semibold">Score</span>
            <span className="text-2xl font-bold text-yellow-400">{score}</span>
          </div>
          <div className="h-8 w-px bg-slate-700" />
          <div className="text-center">
            <span className="text-xs text-slate-400 block uppercase font-semibold">High Score</span>
            <span className="text-2xl font-bold text-teal-400">{Math.max(highScore, score)}</span>
          </div>
        </div>
      </div>

      {/* Display area play game */}
      <div className="relative w-full max-w-3xl h-[550px] bg-slate-950 rounded-2xl border-2 border-slate-800 overflow-hidden shadow-2xl flex">
        
        {/* Grid separite column */}
        {nounColumns.map((col, idx) => (
          <div 
            key={col.id} 
            className={`flex-1 border-r border-slate-900/50 relative flex flex-col justify-end pb-24 ${
              currentBlock?.currentColumn === idx ? 'bg-slate-900/20' : ''
            }`}
          >
            {/* area not yet cac khoi tu da tich luy o day */}
            <div className="flex flex-col-reverse gap-1 px-2 w-full max-h-[250px] overflow-hidden">
              {stackedBlocks[col.id].map((block, bIdx) => (
                <div 
                  key={bIdx}
                  className={`text-center py-2 px-1 rounded text-xs font-bold shadow animate-fade-in ${
                    block.type === 'Adj' ? 'bg-emerald-600/80 text-white' : 'bg-cyan-600/80 text-white'
                  }`}
                >
                  {block.adjectiveOrVerb}
                </div>
              ))}
            </div>

            {/* Ten noun co dinh o day screen */}
            <div className="absolute bottom-0 left-0 right-0 h-20 bg-slate-800 border-t border-slate-700 flex flex-col items-center justify-center p-2 text-center z-10">
              <span className="text-xs text-indigo-400 font-bold tracking-widest">{col.id.toUpperCase()}</span>
              <span className="text-sm font-extrabold text-white mt-0.5">{col.noun}</span>
            </div>
          </div>
        ))}

        {/* Khoi chu currently roi tu do */}
        {isPlaying && currentBlock && (
          <div
            className={`absolute transition-all duration-75 ease-linear shadow-xl rounded-xl p-3 text-center border font-bold z-20 pointer-events-none`}
            style={{
              width: `${100 / nounColumns.length}%`,
              left: `${(currentBlock.currentColumn * 100) / nounColumns.length}%`,
              top: `${currentBlock.yPos}%`,
            }}
          >
            <div className={`rounded-lg py-3 px-2 text-sm md:text-base ${
              currentBlock.type === 'Adj' 
                ? 'bg-gradient-to-br from-emerald-500 to-teal-600 border-emerald-400' 
                : 'bg-gradient-to-br from-cyan-500 to-blue-600 border-cyan-400'
            }`}>
              <span className="text-[10px] uppercase tracking-wider bg-black/30 px-1.5 py-0.5 rounded mr-1.5">
                {currentBlock.type}
              </span>
              {currentBlock.adjectiveOrVerb}
              <span className="block text-xs font-normal mt-1 opacity-90">
                ({currentBlock.meaning})
              </span>
            </div>
          </div>
        )}

        {/* screen display start / end game */}
        {(!isPlaying || isGameOver) && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/85 p-6 text-center">
            <div className="max-w-md">
              {isGameOver ? (
                <>
                  <Trophy className="mx-auto mb-4 h-14 w-14 text-yellow-400" />
                  <h2 className="text-3xl font-extrabold text-yellow-300">Game Over!</h2>
                  <p className="mt-3 text-slate-300">
                    You have run out of time. Please practice more collocations to improve your IELTS Writing skills.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-3xl font-extrabold text-indigo-300">
                    Practice collocations for IELTS Writing
                  </h2>
                  <p className="mt-3 text-slate-300">
                    Move the blocks to the correct noun columns to improve your IELTS Writing skills.
                  </p>
                </>
              )}
              <button
                type="button"
                onClick={startGame}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-bold transition hover:bg-indigo-500"
              >
                {isGameOver ? <RotateCcw size={18} /> : <Play size={18} />}
                {isGameOver ? 'Play Again' : 'Start Learning'}
              </button>
            </div>
          </div>
        )}

        {/* Banner display feedback correct/incorrect */}
        {feedback && (
          <div className={`absolute top-4 left-1/2 z-40 -translate-x-1/2 rounded-full border px-6 py-2.5 text-sm font-bold shadow-lg transition-all animate-pulse ${
            feedback.isCorrect
              ? 'border-emerald-400 bg-emerald-500/90 text-white'
              : 'border-red-400 bg-red-500/90 text-white'
          }`}>
            {feedback.message}
          </div>
        )}
      </div>

      {/* Play game controls */}
      <div className="mt-4 flex items-center gap-3 md:hidden">
        <button
          type="button"
          aria-label="Move left"
          onClick={() => setCurrentBlock(prev => prev ? { ...prev, currentColumn: Math.max(0, prev.currentColumn - 1) } : null)}
          className="rounded-lg bg-slate-800 p-3 hover:bg-slate-700 active:scale-95"
        >
          <ArrowLeft size={20} />
        </button>
        <button
          type="button"
          aria-label="Move fast"
          onClick={() => setCurrentBlock(prev => prev ? { ...prev, yPos: Math.min(MAX_Y, prev.yPos + 10) } : null)}
          className="rounded-lg bg-slate-800 p-3 hover:bg-slate-700 active:scale-95"
        >
          <ArrowDown size={20} />
        </button>
        <button
          type="button"
          aria-label="Move right"
          onClick={() => setCurrentBlock(prev => prev ? { ...prev, currentColumn: Math.min(nounColumns.length - 1, prev.currentColumn + 1) } : null)}
          className="rounded-lg bg-slate-800 p-3 hover:bg-slate-700 active:scale-95"
        >
          <ArrowRight size={20} />
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-slate-400">
        Use the ← → keys to move, and the ↓ key to drop the blocks.
      </p>
    </div>
  );
}
