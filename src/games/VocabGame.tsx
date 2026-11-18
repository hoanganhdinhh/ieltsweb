import React, { useState, useEffect, useRef } from 'react';
import { db } from '../firebase';
import { seedQuestions } from './datagames/VocabGame';
import { collection, getDocs } from 'firebase/firestore';

type VocabType = 'formal' | 'informal';

type VocabWord = {
  text: string;
  type: VocabType;
};

type Bubble = VocabWord & {
  id: number;
  x: number;
  y: number;
  speed: number;
  size: number;
};

export default function VocabGame() {
  const [vocabBank, setVocabBank] = useState<VocabWord[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  
  const gameAreaRef = useRef<HTMLDivElement | null>(null);
  const bubbleIdRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const gameOverRef = useRef(false);
  const livesRef = useRef(3);

  useEffect(() => {
    const initGame = async () => {
      try {
        await seedQuestions();
        const snapshot = await getDocs(collection(db, 'VocabGamequestions'));
        const data = snapshot.docs
          .map((item) => item.data())
          .filter((item): item is VocabWord =>
            typeof item.text === 'string' &&
            (item.type === 'formal' || item.type === 'informal'),
          );
        setVocabBank(data);
      } catch (error) {
        console.error('Error loading Vocab Game questions from Firebase:', error);
        setLoadError('Unable to load Vocab Game questions from Firebase.');
      } finally {
        setLoading(false);
      }
    };

    initGame();
  }, []);

  const loseLife = () => {
    const nextLives = Math.max(0, livesRef.current - 1);
    livesRef.current = nextLives;
    setLives(nextLives);

    if (nextLives === 0) {
      gameOverRef.current = true;
      setGameOver(true);
    }
  };

  // Start game
  const startGame = () => {
    if (vocabBank.length === 0) return;

    setScore(0);
    setLives(3);
    livesRef.current = 3;
    setBubbles([]);
    setGameOver(false);
    gameOverRef.current = false;
    setGameStarted(true);
  };

  // Create new bubble every 1.2 seconds
  useEffect(() => {
    if (!gameStarted || gameOver || vocabBank.length === 0) return;

    const spawnInterval = setInterval(() => {
      if (!gameAreaRef.current) return;
      
      const width = gameAreaRef.current.offsetWidth;
      const randomWord = vocabBank[Math.floor(Math.random() * vocabBank.length)];
      const size = 90 + Math.random() * 30;

      const newBubble = {
        id: bubbleIdRef.current++,
        text: randomWord.text,
        type: randomWord.type,
        x: Math.max(0, Math.random() * (width - size)), // Tranh bong bong tran vien
        y: 500, // Xuat phat tu day khung game
        speed: 1.5 + Math.random() * 2, // Toc do bay random
        size,
      };

      setBubbles((prev) => [...prev, newBubble]);
    }, 1200); // create new bubble every 1.2 seconds

    return () => clearInterval(spawnInterval);
  }, [gameStarted, gameOver, vocabBank]);

  // Vong lap game (Animation Loop de di chuyen bong bong di len)
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const updatePosition = () => {
      setBubbles((prevBubbles) => {
      const updated: Bubble[] = [];
        
        for (let bubble of prevBubbles) {
          const nextY = bubble.y - bubble.speed;

          // Neu bong bong bay mat len tren dinh screen (y < -size)
          if (nextY < -bubble.size) {
            // Neu bo sot tu Formal -> Bi tru mang
            if (bubble.type === 'formal') {
              loseLife();
            }
            // Neu tu Informal bay mat -> Hop le (not yet lai), not phat
            continue;
          }

          updated.push({ ...bubble, y: nextY });
        }
        return updated;
      });

      if (!gameOverRef.current) {
        animationFrameRef.current = requestAnimationFrame(updatePosition);
      }
    };

    animationFrameRef.current = requestAnimationFrame(updatePosition);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [gameStarted, gameOver]);

  // Xu ly khi player bam vao bong bong
  const handlePop = (id: number, type: VocabType) => {
    if (gameOver) return;

    if (type === 'formal') {
      // correct goal: Bam vo tu Formal -> Cong score
      setScore((s) => s + 10);
    } else {
      // incorrect goal: Bam vao tu Informal (tu cam ky) -> Tru mang
      loseLife();
    }

    // delete bong bong da bam khoi list screen
    setBubbles((prev) => prev.filter((b) => b.id !== id));
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">Currently loading vocabulary from Firebase...</div>;
  }

  if (loadError || vocabBank.length === 0) {
    return <div className="min-h-screen bg-slate-900 text-red-400 flex items-center justify-center p-6">{loadError || 'No vocabulary found in Firebase.'}</div>;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white font-sans p-4">
      <h1 className="text-3xl font-extrabold mb-2 text-cyan-400 tracking-wide uppercase !text-white">
         Academic Vocab Pop
      </h1>
      <p className="text-sm text-slate-400 mb-6 text-center max-w-md">
        Pop the bubbles with <span className="text-emerald-400 font-bold">Formal/Academic</span> words.
        Avoid the bubbles with <span className="text-rose-400 font-bold">Informal/Slang</span> words!
      </p>

      {/* Bang thong so */}
      <div className="flex gap-8 mb-4 text-lg font-bold bg-slate-800 px-6 py-2 rounded-full border border-slate-700">
        <div>Score: <span className="text-yellow-400">{score}</span></div>
        <div>Lives: <span className="text-rose-500">{'❤'.repeat(Math.max(0, lives))}</span></div>
      </div>

      {/* area play game */}
      <div 
        ref={gameAreaRef}
        className="relative w-full max-w-lg h-[500px] bg-gradient-to-b from-slate-950 to-slate-900 border-2 border-slate-700 rounded-xl overflow-hidden shadow-2xl"
      >
        {/* screen start / game Over */}
        {!gameStarted || gameOver ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10 p-6 text-center">
            {gameOver ? (
              <>
                <h2 className="text-4xl font-black text-rose-500 mb-2">Game Over</h2>
                <p className="text-xl mb-6">Your score: <span className="text-yellow-400 font-bold">{score}</span></p>
              </>
            ) : (
              <h2 className="text-xl font-medium mb-6 text-slate-300">Ready to start the game?</h2>
            )}
            <button 
              onClick={startGame}
              className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-lg shadow-lg transform active:scale-95 transition-all text-lg"
            >
              {gameOver ? 'Play Again' : 'Start Play'}
            </button>
          </div>
        ) : null}

        {/* Render Bong bong */}
        {bubbles.map((bubble) => (
          <button
            key={bubble.id}
            onClick={() => handlePop(bubble.id, bubble.type)}
            style={{
              left: `${bubble.x}px`,
              top: `${bubble.y}px`,
              width: `${bubble.size}px`,
              height: `${bubble.size}px`,
            }}
            className="absolute rounded-full flex items-center justify-center p-2 text-center text-xs font-bold text-white select-none transition-transform active:scale-90 cursor-pointer shadow-[inset_0_4px_12px_rgba(255,255,255,0.4)] bg-sky-400/30 border border-sky-300 backdrop-blur-[2px] animate-pulse"
          >
            {bubble.text}
          </button>
        ))}
      </div>
    </div>
  );
}
