import React, { useState, useEffect, useRef } from 'react';
import { db } from '../firebase';
import { seedQuestions } from './datagames/GrammerSniper';
import { collection, getDocs } from 'firebase/firestore';

type Word =
  | {
      id: number;
      text: string;
      isWrong: false;
    }
  | {
      id: number;
      text: string;
      isWrong: true;
      correctText: string;
      errorType: string;
    };

type ShotStatus = 'correct' | 'wrong';
type ShotWords = Record<number, ShotStatus>;

type Level = {
  id: number;
  sentence: Word[];
};

export default function GrammarSniper() {
  const [questions, setQuestions] = useState<Level[]>([]);
  const [score, setScore] = useState(0);
  const [hp, setHp] = useState(3);
  const [currentLevel, setCurrentLevel] = useState(0);
  const [position, setPosition] = useState(100); // Vi tri chay tu 100% -> -100%
  const [shotWords, setShotWords] = useState<ShotWords>({}); // save status cac tu da bi you trung
  const [gameOver, setGameOver] = useState(false);
  const [gameWin, setGameWin] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const requestRef = useRef<number | null>(null);
  const positionRef = useRef(100);
  const levelTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentSentence = questions[currentLevel]?.sentence || [];

  useEffect(() => {
    const initGame = async () => {
      try {
        await seedQuestions();
        const snapshot = await getDocs(collection(db, 'GrammarSniperGame'));
        const data = snapshot.docs
          .map((question) => ({ id: Number(question.data().id), ...question.data() }))
          .sort((first, second) => first.id - second.id);
        setQuestions(data as Level[]);
      } catch (error) {
        console.error('Error loading Grammar Sniper questions from Firebase:', error);
        setLoadError('Unable to load Grammar Sniper questions from Firebase.');
      } finally {
        setLoading(false);
      }
    };

    initGame();
  }, []);

  // Tinh so luong error incorrect trong question hien load de biet khi nao hoan bar level
  const totalErrorsInSentence = currentSentence.filter(w => w.isWrong).length;
  const correctShotsCount = Object.values(shotWords).filter(status => status === 'correct').length;
  const levelComplete = correctShotsCount === totalErrorsInSentence && totalErrorsInSentence > 0;

  // Hieu ung dich chuyen doan van (Text running)
  useEffect(() => {
    if (gameOver || gameWin || levelComplete) return;

    const animate = () => {
      const nextPosition = positionRef.current - 0.15;

      if (nextPosition <= -100) {
        positionRef.current = 100;
        setPosition(100);
        setHp((prevHp) => {
          if (prevHp <= 1) {
            setGameOver(true);
            return 0;
          }
          return prevHp - 1;
        });
        setShotWords({});
        setExplanation("You missed the error in this question!");
      } else {
        positionRef.current = nextPosition;
        setPosition(nextPosition);
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current !== null) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [currentLevel, gameOver, gameWin, levelComplete]);

  // Xu ly khi qua man new
  useEffect(() => {
    if (levelComplete && !gameOver && !gameWin) {
      if (currentLevel + 1 < questions.length) {
        levelTimeoutRef.current = setTimeout(() => {
          setCurrentLevel(prev => prev + 1);
          setShotWords({});
          positionRef.current = 100;
          setPosition(100);
          setExplanation("");
        }, 2000);
      }

      return () => {
        if (levelTimeoutRef.current !== null) {
          clearTimeout(levelTimeoutRef.current);
        }
      };
    }
  }, [levelComplete, gameOver, gameWin, currentLevel, questions.length]);

  // Xu ly khi player "you" (click) vao mot tu
  const handleSnipe = (word: Word) => {
    if (gameOver || gameWin || shotWords[word.id]) return;

    if (word.isWrong) {
      // you trung goal error incorrect
      setScore(prev => prev + 100);
      setShotWords(prev => ({ ...prev, [word.id]: 'correct' }));
      setExplanation(`🎯 Correct! Error: ${word.errorType} -> Edit: "${word.correctText}"`);
      if (correctShotsCount + 1 === totalErrorsInSentence) {
        if (currentLevel + 1 < questions.length) {
          setExplanation("Congratulations! You have fixed all the errors in this sentence.");
        } else {
          setGameWin(true);
        }
      }
    } else {
      // you nham tu correct
      setShotWords(prev => ({ ...prev, [word.id]: 'wrong' }));
      setExplanation(`❌ You missed! "${word.text}" has no error.`);
      setHp(prev => {
        if (prev <= 1) {
          setGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }
  };

  const restartGame = () => {
    setScore(0);
    setHp(3);
    setCurrentLevel(0);
    positionRef.current = 100;
    setPosition(100);
    setShotWords({});
    setGameOver(false);
    setGameWin(false);
    setExplanation("");
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-6">Currently loading questions from Firebase...</div>;
  }

  if (loadError || questions.length === 0) {
    return <div className="min-h-screen bg-gray-900 text-red-400 flex items-center justify-center p-6">{loadError || 'No Grammar Sniper questions found in Firebase.'}</div>;
  }

  return (
    <div className="flex flex-col items-center justify-between min-h-screen bg-gray-900 text-white p-6 font-sans select-none cursor-crosshair">
      {/* HUD Bar (information score so, HP) */}
      <div className="w-full max-w-4xl flex justify-between items-center bg-gray-800 p-4 rounded-xl shadow-lg border border-gray-700">
        <div>
          <h1 className="text-xl font-bold text-amber-400 tracking-wider !text-white"> GRAMMAR SNIPER</h1>
          <p className="text-xs text-gray-400 mt-1">Practice your grammar skills with this fun game!</p>
        </div>
        <div className="flex gap-6 text-lg font-semibold">
          <div>Score: <span className="text-green-400 font-mono text-xl">{score}</span></div>
          <div>HP: <span className="text-red-500 text-xl">{"❤".repeat(hp)}{"🖤".repeat(3-hp)}</span></div>
          <div>Question: <span className="text-blue-400">{currentLevel + 1}/{questions.length}</span></div>
        </div>
      </div>

      {/* Truong you (Noi chu chay tu phai qua trai) */}
      <div className="w-full max-w-4xl h-64 bg-slate-950 rounded-2xl relative overflow-hidden border-4 border-slate-800 flex items-center shadow-inner">
        {/* Duong vach hong tam gia lap */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-30"></div>
        <div className="absolute inset-x-0 h-0.5 bg-dashed bg-emerald-500/20 top-1/2"></div>

        {!gameOver && !gameWin && (
          <div 
            className="absolute white-space-nowrap flex gap-4 transition-transform ease-linear"
            style={{ transform: `translateX(${position}%)`, whiteSpace: 'nowrap' }}
          >
            {currentSentence.map((word) => {
              let btnStyle = "text-3xl font-medium px-2 py-1 rounded transition-all transform hover:scale-110 ";
              const displayText = shotWords[word.id] === 'correct' && word.isWrong
                ? word.correctText
                : word.text;
              if (shotWords[word.id] === 'correct') {
                btnStyle += "bg-green-600 text-white line-through border border-green-400 shadow-lg shadow-green-500/50";
              } else if (shotWords[word.id] === 'wrong') {
                btnStyle += "bg-red-600 text-white animate-shake";
              } else {
                btnStyle += "text-gray-200 hover:bg-amber-500/20 hover:text-amber-300";
              }

              return (
                <button
                  key={word.id}
                  onClick={() => handleSnipe(word)}
                  disabled={Boolean(shotWords[word.id])}
                  className={btnStyle}
                >
                  {displayText}
                </button>
              );
            })}
          </div>
        )}

        {/* screen game Over */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-4 animate-fade-in">
            <h2 className="text-4xl font-extrabold text-red-500 tracking-wide">MISSION FAILED (Out of lives)</h2>
            <p className="text-gray-400">Correct errors in verbs and articles to improve your grammar skills!</p>
            <button onClick={restartGame} className="px-6 py-3 bg-amber-500 text-black font-bold rounded-lg hover:bg-amber-400 transition">Play Again</button>
          </div>
        )}

        {/* screen game Win */}
        {gameWin && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-4 animate-fade-in">
            <h2 className="text-4xl font-extrabold text-green-400 tracking-wide">EXCELLENT SNIPER!</h2>
            <p className="text-gray-300 text-lg">You have successfully fixed all the grammar errors!</p>
            <p className="text-amber-400 text-2xl font-bold font-mono">Total score: {score}</p>
            <button onClick={restartGame} className="px-6 py-3 bg-green-500 text-black font-bold rounded-lg hover:bg-green-400 transition">Play Again</button>
          </div>
        )}
      </div>

      {/* Bang part tich va Explanation error incorrect (Tro thu dac luc practice IELTS) */}
      <div className="w-full max-w-4xl h-24 bg-gray-800/60 border border-gray-700/60 rounded-xl p-4 flex items-center justify-center text-center">
        {explanation ? (
          <p className="text-lg font-medium text-amber-300 animate-pulse">{explanation}</p>
        ) : (
          <p className="text-gray-400 italic">Click on the words with errors to fix them!</p>
        )}
      </div>
    </div>
  );
}
