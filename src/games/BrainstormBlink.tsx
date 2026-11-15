import React, { useState, useEffect } from 'react';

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

// Bo data prompt IELTS Task 2 mau
const IELTS_TOPICS: Topic[] = [
  {
    id: 1,
    question: "Some people think that universities should provide graduates with the knowledge and skills needed in the workplace. Others think that the true function of a university should be to give access to knowledge for its own sake, regardless of whether the course is useful to an employer.",
    type: "Discussion",
    duration: 45,
    options: [
      { id: 'a1', text: "Universities should focus on practical skills to reduce graduate unemployment rates.", type: "agree_workplace", isCorrect: true },
      { id: 'a2', text: "Companies prefer hiring candidates who require minimal onboarding training.", type: "agree_workplace", isCorrect: true },
      { id: 'a3', text: "Pure academic research drives please-term human innovation and philosophical growth.", type: "agree_knowledge", isCorrect: true },
      { id: 'a4', text: "Studying history or philosophy helps students develop critical thinking, not just job skills.", type: "agree_knowledge", isCorrect: true },
      { id: 'w1', text: "University students should spend more time playing sports to stay healthy.", type: "wrong", isCorrect: false },
      { id: 'w2', text: "Online degrees are becoming cheaper than traditional on-campus degrees.", type: "wrong", isCorrect: false }
    ],
    requiredCorrectCount: 4
  },
  {
    id: 2,
    question: "International tourism has become a huge industry in the world. Some people think that the problems caused by international tourism outweigh the benefits.",
    type: "Advantages vs Disadvantages",
    duration: 35,
    options: [
      { id: 'b1', text: "Tourism boosts local economies and creates jobs in hospitality and transport.", type: "benefit", isCorrect: true },
      { id: 'b2', text: "Cultural exchange promotes global understanding and tolerance between countries.", type: "benefit", isCorrect: true },
      { id: 'b3', text: "Mass tourism leads to environmental degradation and destruction of natural habitats.", type: "problem", isCorrect: true },
      { id: 'b4', text: "Commercialization can erode traditional customs and local cultures.", type: "problem", isCorrect: true },
      { id: 'w3', text: "Learning a foreign language is essential before traveling abroad.", type: "wrong", isCorrect: false },
      { id: 'w4', text: "Passports should be made digital to speed up airport security checks.", type: "wrong", isCorrect: false }
    ],
    requiredCorrectCount: 4
  }
];

export default function BrainstormBlink() {
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'RESULT'>('START');
  const [currentTopicIndex, setCurrentTopicIndex] = useState<number>(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [score, setScore] = useState<number>(0);

  const currentTopic = IELTS_TOPICS[currentTopicIndex];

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
    setTimeLeft(IELTS_TOPICS[index].duration);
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

    if (currentTopicIndex + 1 < IELTS_TOPICS.length) {
      setCurrentTopicIndex(prev => prev + 1);
      initRound(currentTopicIndex + 1);
    } else {
      setGameState('RESULT');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between p-6 font-sans">
      {/* Header */}
      <header className="text-center py-4 border-b border-slate-800">
        <h1 className="text-3xl font-extrabold text-amber-400 tracking-wider">⚡ BRAINSTORM BLINK</h1>
        <p className="text-sm text-slate-400 mt-1">Chop mat nay idea — Pha tan con bi y IELTS Writing Task 2</p>
      </header>

      {/* Main Content Areas */}
      <main className="flex-1 flex flex-col justify-center items-center max-w-4xl mx-auto w-full my-6">
        
        {/* screen start */}
        {gameState === 'START' && (
          <div className="text-center space-y-6 max-w-xl">
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
              <h3 className="text-xl font-bold mb-4 text-emerald-400">Luat play sieu toc:</h3>
              <ul className="text-left space-y-3 text-slate-300">
                <li>⏱ system display random 1 de <strong>IELTS Writing Task 2</strong>.</li>
                <li>🎯 you co vai muoi giay de quet nhanh va click select cac <strong>argument (Ideas) correct trong tam prompt</strong>.</li>
                <li>❌ warning: select nham y bi lac de (Off-topic) hoac y yeu se bi tru score!</li>
              </ul>
            </div>
            <button 
              onClick={startGame}
              className="px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl text-xl font-bold tracking-wide hover:brightness-110 active:scale-95 transition-all shadow-lg"
            >
              start CHIEN THAN 🚀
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
                <span className="ml-3 text-slate-400 text-sm">De so: {currentTopicIndex + 1}/{IELTS_TOPICS.length}</span>
              </div>
              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <p className="text-xs text-slate-400">time con lai</p>
                  <p className={`text-2xl font-black ${timeLeft <= 10 ? 'text-rose-500 animate-pulse' : 'text-emerald-400'}`}>
                    ⏱ {timeLeft}s
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">score hien load</p>
                  <p className="text-2xl font-black text-amber-400">✨ {score}</p>
                </div>
              </div>
            </div>

            {/* prompt viet IELTS */}
            <div className="bg-slate-800/80 p-6 rounded-2xl border-l-4 border-amber-500 shadow-inner">
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-2">IELTS Prompt:</h2>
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
                <span>Chot idea & continue</span>
                <span>➔</span>
              </button>
            </div>
          </div>
        )}
        {/* screen Bao cao result */}
        {gameState === 'RESULT' && (

          <div className="text-center">
            <h2 className="text-2xl font-bold text-amber-400 mb-4">HET GIO! 🎉</h2>
            <p className="text-lg text-slate-300 mb-2">
              total score part xa Brainstorm your:
            </p>
            <p className="text-3xl font-bold text-emerald-400 mb-4">
              {score}
            </p>
            <p className="text-slate-400 mb-4">
              {score >= 6 ? "🔥 Tu duy sieu toc! you da san sang ha guc Task 2." : "⏱ please practice tap add de day nhanh toc do part xa."}
            </p>
            <button 
              onClick={startGame}
              className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-lg shadow-lg transform active:scale-95 transition-all text-lg"
            >
              play LAI TRAN new 🔁
            </button>
          </div>
        )}
      </main>
    </div>
)}
