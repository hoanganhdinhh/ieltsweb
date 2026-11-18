import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Car, Zap, RefreshCw, XCircle, Clock } from 'lucide-react';

// Khai bao kieu data cho Lua select
interface Option {
  text: string;
  isCorrect: boolean;
  band: string;
}

// Khai bao kieu data cho question question
interface Question {
  id: number;
  sentence: string;
  underlined: string;
  options: Option[];
  explanation: string;
}

// Khai bao cac status cua game bang Type
type GameState = 'START' | 'PLAYING' | 'FINISHED';

// bank question question mau IELTS (Task 1 & Task 2)
const QUESTIONS_DATABASE: Question[] = [
  {
    id: 1,
    sentence: "The chart shows the number of people who visited New York between 2010 and 2020.",
    underlined: "shows the number of people who visited",
    options: [
      { text: "illustrates the influx of travellers to", isCorrect: true, band: "7.5+" },
      { text: "displays many persons go to", isCorrect: false, band: "5.5" },
      { text: "reveals the figures of human visiting", isCorrect: false, band: "6.0" },
      { text: "maps out the quantity of people arriving", isCorrect: false, band: "6.5" }
    ],
    explanation: "'Illustrates the influx of travellers to' is an advanced structure that serves as a sophisticated replacement for phrases indicating the number of visitors."
  },
  {
    id: 2,
    sentence: "Fossil fuels are running out, so we need to find alternative energy sources.",
    underlined: "are running out",
    options: [
      { text: "are becoming missing", isCorrect: false, band: "5.0" },
      { text: "are being depleted rapidly", isCorrect: true, band: "7.5+" },
      { text: "are finishing their amounts", isCorrect: false, band: "5.5" },
      { text: "go down to zero", isCorrect: false, band: "4.5" }
    ],
    explanation: "'Depleted' is a high-scoring academic vocabulary item for Task 2 compared to everyday phrasal verbs like 'run out'."
  },
  {
    id: 3,
    sentence: "The consumption of fast food increased sharply over the period.",
    underlined: "increased sharply",
    options: [
      { text: "went up highly", isCorrect: false, band: "5.5" },
      { text: "saw a dramatic growth", isCorrect: true, band: "7.0" },
      { text: "experienced a small rise", isCorrect: false, band: "6.0" },
      { text: "climbed step by step", isCorrect: false, band: "5.5" }
    ],
    explanation: "Transforming a [Verb + Adverb] structure into a [Verb + Adjective + Noun] phrase ('saw a dramatic growth') is a classic paraphrasing technique in Task 1."
  },
  {
    id: 4,
    sentence: "Governments should solve the problem of environmental pollution immediately.",
    underlined: "solve the problem of",
    options: [
      { text: "take care of the things about", isCorrect: false, band: "5.0" },
      { text: "clear the troubles of", isCorrect: false, band: "5.5" },
      { text: "adopt immediate measures to address", isCorrect: true, band: "8.0" },
      { text: "do something with", isCorrect: false, band: "4.5" }
    ],
    explanation: "'Adopt immediate measures to address' elevates argumentative writing by upgrading a simple verb into a formal academic collocation."
  }
];


export default function ParaphraseSprint() {
  const [gameState, setGameState] = useState<GameState>('START');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [playerProgress, setPlayerProgress] = useState<number>(0); 
  const [rivalProgress, setRivalProgress] = useState<number>(0);   
  const [timeLeft, setTimeLeft] = useState<number>(15);            
  const [selectedAnswer, setSelectedAnswer] = useState<Option | null>(null);
  const [feedback, setFeedback] = useState<'CORRECT' | 'WRONG' | null>(null);

  const currentQuestion: Question = QUESTIONS_DATABASE[currentIdx];
  const timerRef = useRef<NodeJS.Timeout | number | null>(null);

  const startGame = () => {
    setGameState('PLAYING');
    setCurrentIdx(0);
    setScore(0);
    setPlayerProgress(0);
    setRivalProgress(0);
    resetQuestionState(15);
  };

  const resetQuestionState = (time: number) => {
    setSelectedAnswer(null);
    setFeedback(null);
    setTimeLeft(time);
  };

  useEffect(() => {
    if (gameState === 'PLAYING' && !feedback) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleAnswerSelection(null, false);
            return 0;
          }
          return prev - 1;
        });

        setRivalProgress((prev) => {
          const nextProgress = prev + Math.random() * 1.8;
          if (nextProgress >= 100) {
            endGame();
            return 100;
          }
          return nextProgress;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current as number);
    };
  }, [gameState, feedback, currentIdx]);

  const handleAnswerSelection = (option: Option | null, isCorrect: boolean) => {
    if (timerRef.current) clearInterval(timerRef.current as number);
    setSelectedAnswer(option);
    
    if (isCorrect) {
      setFeedback('CORRECT');
      setScore((prev) => prev + 1);
      setPlayerProgress((prev) => {
        const next = prev + 25;
        if (next >= 100) setTimeout(() => endGame(), 1500);
        return next >= 100 ? 100 : next;
      });
    } else {
      setFeedback('WRONG');
      setRivalProgress((prev) => (prev + 12 >= 100 ? 100 : prev + 12));
    }
  };

  const nextQuestion = () => {
    if (currentIdx + 1 < QUESTIONS_DATABASE.length) {
      setCurrentIdx((prev) => prev + 1);
      resetQuestionState(15);
    } else {
      endGame();
    }
  };

  const endGame = () => {
    setGameState('FINISHED');
    if (timerRef.current) clearInterval(timerRef.current as number);
  };

  // Ham render question question duoc tach chuoi an toan bang mang va khoa key trong React/TSX
  const renderHighlightedSentence = (sentence: string, underlined: string) => {
    const parts = sentence.split(underlined);
    return (
      <p className="text-xl text-slate-800 leading-relaxed font-medium">
        {parts[0]}
        <span className="underline decoration-indigo-500 decoration-4 text-indigo-700 font-bold bg-indigo-50 px-1 rounded">
          {underlined}
        </span>
        {parts[1]}
      </p>
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans flex flex-col items-center justify-between p-4">
      
      {/* HEADER BAR */}
      <header className="w-full max-w-4xl bg-slate-800 rounded-2xl p-4 shadow-xl border border-slate-700 flex justify-between items-center mt-2">
        <div className="flex items-center gap-3">
          {/* <Zap className="text-amber-400 animate-pulse" size={32} /> */}
          <div>
            <h1 className="text-xl font-black uppercase tracking-wider !text-white">
              Paraphrase Sprint
            </h1>
            <p className="text-xs text-slate-400 font-semibold tracking-wide">IELTS LEXICAL RESOURCE SPEEDRUN</p>
          </div>
        </div>
        {gameState === 'PLAYING' && (
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-slate-900 px-4 py-2 rounded-xl border border-slate-700">
              <Clock className={`w-5 h-5 ${timeLeft <= 5 ? 'text-red-500 animate-ping' : 'text-emerald-400'}`} />
              <span className="font-mono text-lg font-bold w-6 text-center">{timeLeft}s</span>
            </div>
            <div className="text-right">
              <span className="text-xs uppercase text-slate-400 block font-bold">Question Progress</span>
              <span className="text-sm font-black text-indigo-400">{currentIdx + 1} / {QUESTIONS_DATABASE.length}</span>
            </div>
          </div>
        )}
      </header>

      {/* GAMEBOARD CONTAINER */}
      <main className="w-full max-w-4xl flex-1 flex flex-col justify-center my-6 gap-6">
        
        {/* LAN DUA XE TOC DO (RACE TRACK) */}
        {gameState === 'PLAYING' && (
          <div className="bg-slate-950 rounded-2xl p-6 border-2 border-slate-800 shadow-2xl relative overflow-hidden flex flex-col gap-4">
            {/* Duong dua player */}
            <div className="relative h-14 bg-slate-900 rounded-xl border border-slate-800 flex items-center px-4">
              <div className="absolute left-0 top-0 bottom-0 w-2 bg-emerald-500 rounded-l-xl"></div>
              <span className="absolute left-4 text-xs font-bold text-slate-700 uppercase tracking-widest">YOU</span>
              <div 
                className="absolute transition-all duration-700 ease-out z-10 flex items-center gap-1"
                style={{ left: `calc(${playerProgress}% - 40px)`, minWidth: '40px' }}
              >
                <Car className="text-emerald-400 transform -scale-x-100" size={36} />
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">Band {score + 5}.0</span>
              </div>
              <div className="absolute right-4 text-slate-800 font-black tracking-widest text-lg">FINISH</div>
            </div>

            {/* Duong dua Doi thu AI */}
            <div className="relative h-14 bg-slate-900 rounded-xl border border-slate-800 flex items-center px-4">
              <div className="absolute left-0 top-0 bottom-0 w-2 bg-rose-500 rounded-l-xl"></div>
              <span className="absolute left-4 text-xs font-bold text-slate-700 uppercase tracking-widest">RIVAL (AI)</span>
              <div 
                className="absolute transition-all duration-300 ease-linear z-10"
                style={{ left: `calc(${rivalProgress}% - 40px)`, minWidth: '40px' }}
              >
                <Car className="text-rose-400 transform -scale-x-100" size={36} />
              </div>
              <span className="absolute right-4 text-slate-800 font-black tracking-widest text-lg">FINISH</span>
            </div>
          </div>
        )}

        {/* SCREEN 1: START SCREEN */}
        {gameState === 'START' && (
          <section className="bg-white rounded-2xl p-8 text-slate-800 shadow-2xl text-center">
            <Trophy className="mx-auto text-amber-500 mb-4" size={56} />
            <h2 className="text-3xl font-black text-indigo-700 mb-3">PARAPHRASE SPRINT</h2>
            <p className="max-w-2xl mx-auto text-slate-600 leading-relaxed">
              Speedrun your paraphrasing skills in this IELTS-themed game! 
              Compete against an AI opponent by selecting the best paraphrased option for each underlined phrase. The faster and more accurate you are, the better your score and band prediction will be.
            </p>
            <div className="max-w-xl mx-auto mt-6 p-5 rounded-xl bg-indigo-50 text-left text-sm text-slate-700 space-y-2">
              <p className="font-bold text-indigo-800">🏁 Rules:</p>
              <p>• You have 15 seconds to think about the underlined phrase.</p>
              <p>• Select correct option to increase your speed.</p>
              <p>• If you select incorrect option or TIME'S UP, your car will be stopped and your rival will overtake you.</p>
            </div>
            <button
              onClick={startGame}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-3 font-bold text-white shadow-lg transition hover:bg-indigo-500"
            >
              <Car size={22} /> Start!
            </button>
          </section>
        )}

        {/* SCREEN 2: GAMEPLAY PLAYING */}
        {gameState === 'PLAYING' && (
          <section className="bg-white rounded-2xl p-6 text-slate-800 shadow-2xl">
            <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">IELTS Target Paraphrase</p>
            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-5">
              {renderHighlightedSentence(currentQuestion.sentence, currentQuestion.underlined)}
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedAnswer === option;
                let buttonStyle = "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700/80 hover:border-slate-600";
                if (feedback) {
                  if (option.isCorrect) {
                    buttonStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-300 ring-2 ring-emerald-500";
                  } else if (isSelected) {
                    buttonStyle = "bg-rose-500/20 border-rose-500 text-rose-300 ring-2 ring-rose-500 opacity-60";
                  } else {
                    buttonStyle = "bg-slate-800/40 border-slate-800 text-slate-500 cursor-not-allowed";
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={!!feedback}
                    onClick={() => handleAnswerSelection(option, option.isCorrect)}
                    className={`p-5 rounded-xl border text-left font-medium transition-all flex items-start justify-between gap-3 text-base shadow-md group ${buttonStyle}`}
                  >
                    <span>{option.text}</span>
                    <span className={`text-[10px] font-black px-1.5 py-0.5 rounded border uppercase tracking-tight shrink-0 ${
                      feedback
                        ? 'bg-slate-700 text-slate-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400 group-hover:text-white'
                    }`}>
                      {feedback && option.isCorrect ? 'Best Fit' : `Est. ${option.band}`}
                    </span>
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div className={`mt-5 p-5 rounded-xl border flex flex-col gap-3 ${
                feedback === 'CORRECT'
                  ? 'bg-emerald-950/60 border-emerald-800/80 text-emerald-100'
                  : 'bg-rose-950/60 border-rose-800/80 text-rose-100'
              }`}>
                <p className="font-bold">
                  {feedback === 'CORRECT'
                    ? ' Excellent! Your car is speeding up.'
                    : ' Incorrect! Your car is stopped.'}
                </p>
                <p className="text-sm">{currentQuestion.explanation}</p>
                <button
                  onClick={nextQuestion}
                  className="self-end rounded-lg bg-white/10 px-4 py-2 font-bold transition hover:bg-white/20"
                >
                  {currentIdx + 1 === QUESTIONS_DATABASE.length
                    ? 'View result'
                    : 'Continue →'}
                </button>
              </div>
            )}
          </section>
        )}

        {/* SCREEN 3: FINISHED RESULTS */}
        {gameState === 'FINISHED' && (
          <section className="bg-white rounded-2xl p-8 text-center text-slate-800 shadow-2xl">
            {playerProgress >= rivalProgress ? (
              <Trophy className="mx-auto text-amber-400 animate-bounce" size={64} />
            ) : (
              <XCircle className="mx-auto text-slate-500" size={64} />
            )}
            <h2 className="mt-4 text-3xl font-black text-indigo-700">
              {playerProgress >= rivalProgress ? '🏆 You are the winner!' : '🏳 You are the loser!'}
            </h2>
            <p className="mt-3 text-slate-600">
              {playerProgress >= rivalProgress
                ? 'Paraphrasing skills are excellent and help you outperform the AI opponent.'
                : 'The AI opponent has a much wider vocabulary and is faster at generating responses. Please keep practicing to improve your skills!'}
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-100 p-4">
                <span className="block text-sm text-slate-500">Correct percentage</span>
                <strong className="text-2xl text-indigo-700">
                  {Math.round((score / QUESTIONS_DATABASE.length) * 100)}%
                </strong>
              </div>
              <div className="rounded-xl bg-slate-100 p-4">
                <span className="block text-sm text-slate-500"> IELTS Band </span>
                <strong className="text-2xl text-indigo-700">Band {(5 + score * 0.5).toFixed(1)}</strong>
              </div>
            </div>
            <button
              onClick={startGame}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-3 font-bold text-white shadow-lg transition hover:bg-indigo-500"
            >
              <RefreshCw size={20} /> Play Again
            </button>
          </section>
        )}
      </main>

      <footer className="pb-2 text-center text-xs text-slate-500">
        Paraphrase Sprint Web game Engine • Designed support IELTS Writing Task 1 & Task2
      </footer>
    </div>
  );
}