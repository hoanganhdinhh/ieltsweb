import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { seedQuestions } from './datagames/BrainstormBlink';
import { collection, getDocs } from 'firebase/firestore';

// Dinh nghia kieu data cho TypeScript
interface Option {
  id: string;
  text: string;
  type: string;
  isCorrect: boolean;
}

interface Topic {
  id: number;
  question: string;
  type: string;
  duration: number;
  options: Option[];
  requiredCorrectCount: number;
}

export default function BrainstormBlink() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'RESULT'>('START');
  const [currentTopicIndex, setCurrentTopicIndex] = useState<number>(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const currentTopic = topics[currentTopicIndex];

  useEffect(() => {
    const initGame = async () => {
      try {
        await seedQuestions();
        const querySnapshot = await getDocs(collection(db, 'BrainstormBlinkGame'));
        const data = querySnapshot.docs
          .map((question) => ({ id: Number(question.data().id), ...question.data() }))
          .sort((first, second) => first.id - second.id);
        setTopics(data as Topic[]);
      } catch (err) {
        console.error('Error loading Brainstorm Blink questions from Firebase:', err);
        setLoadError('Unable to load Brainstorm Blink questions from Firebase.');
      } finally {
        setLoading(false);
      }
    };
    initGame();
  }, []);
  // Bo dem nguoc time ap luc
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    if (timeLeft <= 0) {
      handleTimeOut();
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, gameState]);

  const startGame = () => {
    setGameState('PLAYING');
    setCurrentTopicIndex(0);
    setScore(0);
    initRound(0);
  };

  const initRound = (index: number) => {
    setSelectedIds([]);
    setTimeLeft(topics[index].duration);
  };

  const handleOptionClick = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleTimeOut = () => {
    handleSubmit();
  };

  const handleSubmit = () => {
    let correctSelections = 0;
    let wrongSelections = 0;

    selectedIds.forEach(id => {
      const option = currentTopic.options.find(opt => opt.id === id);
      if (option && option.isCorrect) {
        correctSelections++;
      } else {
        wrongSelections++;
      }
    });

    const roundScore = Math.max(0, correctSelections - wrongSelections);
    setScore(prev => prev + roundScore);

    if (currentTopicIndex + 1 < topics.length) {
      setCurrentTopicIndex(prev => prev + 1);
      initRound(currentTopicIndex + 1);
    } else {
      setGameState('RESULT');
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-6">Currently loading questions from Firebase...</div>;
  }

  if (loadError || !currentTopic) {
    return <div className="min-h-screen bg-slate-900 text-rose-400 flex items-center justify-center p-6">{loadError || 'No Brainstorm Blink questions found in Firebase.'}</div>;
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between p-6 font-sans">
      {/* Header */}
      <header className="text-center py-4 border-b border-slate-800">
        <h1 className="text-3xl font-extrabold !text-white tracking-wider"> BRAINSTORM BLINK</h1>
        <p className="text-sm text-slate-400 mt-1">
        Instant Idea Generation for IELTS Writing Task 2</p>
      </header>

      {/* Main Content Areas */}
      <main className="flex-1 flex flex-col justify-center items-center max-w-4xl mx-auto w-full my-6">
        
        {/* screen start */}
        {gameState === 'START' && (
          <div className="text-center space-y-6 max-w-xl">
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
              <h3 className="text-xl font-bold mb-4 text-emerald-400">How to Play:</h3>
              <ul className="text-left space-y-3 text-slate-300">
                <li>⏱ System display random <strong>IELTS Writing Task 2</strong>.</li>
                <li>🎯 You have a few seconds to quickly scan and click select <strong>argument (Ideas) correct idea</strong>.</li>
                <li>❌ Warning: Choosing an option that is off-topic or weak/inadequate will result in a score deduction!</li>
              </ul>
            </div>
            <button 
              onClick={startGame}
              className="px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl text-xl font-bold tracking-wide hover:brightness-110 active:scale-95 transition-all shadow-lg"
            >
              Start
            </button>
          </div>
        )}

        {/* screen currently play */}
        {gameState === 'PLAYING' && (
          <div className="w-full space-y-6 animate-fadeIn">
            {/* bar display status Tran dau */}
            <div className="flex justify-between items-center bg-slate-800 p-4 rounded-xl border border-slate-700">
              <div>
                <span className="text-xs uppercase bg-amber-500/20 text-amber-400 px-2.5 py-1 rounded font-bold">
                  {currentTopic.type}
                </span>
                <span className="ml-3 text-slate-400 text-sm">Topic: {currentTopicIndex + 1}/{topics.length}</span>
              </div>
              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <p className="text-xs text-slate-400">Time left</p>
                  <p className={`text-2xl font-black ${timeLeft <= 10 ? 'text-rose-500 animate-pulse' : 'text-emerald-400'}`}>
                    ⏱ {timeLeft}s
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Score</p>
                  <p className="text-2xl font-black text-amber-400">✨ {score}</p>
                </div>
              </div>
            </div>

            {/* prompt viet IELTS */}
            <div className="bg-slate-800/80 p-6 rounded-2xl border-l-4 border-amber-500 shadow-inner">
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-2 !text-white">IELTS Question:</h2>
              <p className="text-lg md:text-xl font-medium leading-relaxed italic text-slate-100">
                {`"${currentTopic.question}"`}
              </p>
            </div>

            {/* list cac argument de player click nhanh */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentTopic.options.map((option) => {
                const isSelected = selectedIds.includes(option.id);
                return (
                  <button
                    key={option.id}
                    onClick={() => handleOptionClick(option.id)}
                    className={`p-4 rounded-xl text-left border transition-all text-sm md:text-base leading-snug flex items-start space-x-3 
                      ${isSelected 
                        ? 'bg-amber-500/20 border-amber-400 shadow-md ring-2 ring-amber-500/30 text-amber-200' 
                        : 'bg-slate-800/40 border-slate-700 hover:border-slate-500 hover:bg-slate-800 text-slate-300'
                      }`}
                  >
                    <div className={`w-5 h-5 rounded flex items-center justify-center border mt-0.5 shrink-0
                      ${isSelected ? 'border-amber-400 bg-amber-500 text-slate-900 font-bold' : 'border-slate-500'}`}
                    >
                      {isSelected && "✓"}
                    </div>
                    <span>{option.text}</span>
                  </button>
                );
              })}
            </div>

            {/* button Nop bai qua man new */}
            <div className="flex justify-end pt-2">
              <button
                onClick={handleSubmit}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 active:scale-95 transition-all text-white font-bold rounded-xl shadow-lg flex items-center space-x-2"
              >
                <span>Submit & continue</span>
                {/* <span>➔</span> */}
              </button>
            </div>
          </div>
        )}
        {/* screen Bao cao result */}
        {gameState === 'RESULT' && (

          <div className="text-center">
            <h2 className="text-2xl font-bold text-amber-400 mb-4 !text-white">Time Out!</h2>
            <p className="text-lg text-slate-300 mb-2">
              Your final score is:
            </p>
            <p className="text-3xl font-bold text-emerald-400 mb-4">
              {score}
            </p>
            <p className="text-slate-400 mb-4">
              {score >= 6 ? "Lightning-fast thinking! Are you ready to crush Task 2?." : "⏱ Please practice tap add to quickly do the far part."}
            </p>
            <button 
              onClick={startGame}
              className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-lg shadow-lg transform active:scale-95 transition-all text-lg"
            >
              Play Again
            </button>
          </div>
        )}
      </main>
    </div>
)}
