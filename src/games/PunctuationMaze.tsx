import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { seedQuestions } from './datagames/PunctuationMaze';
import { collection, getDocs } from 'firebase/firestore';

type QuestionOption = {
  id: string;
  text: string;
  correct: boolean;
  explanation: string;
};

type Question = {
  id: number;
  sentence_runon: string;
  options: QuestionOption[];
  target_blank: string;
  skill_tip: string;
};

export default function PunctuationMaze() {
  const [questionsData, setQuestionsData] = useState<Question[]>([]);
  const [currentLevel, setCurrentLevel] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<QuestionOption | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const initGame = async () => {
      try {
        await seedQuestions();
        const snapshot = await getDocs(collection(db, 'PunctuationMazeGame'));
        const data = snapshot.docs
          .map((question) => ({ id: Number(question.data().id), ...question.data() } as Question))
          .sort((first, second) => first.id - second.id);
        setQuestionsData(data);
      } catch (error) {
        console.error('Error loading Punctuation Maze questions from Firebase:', error);
        setLoadError('Unable to load Punctuation Maze questions from Firebase.');
      } finally {
        setLoading(false);
      }
    };

    initGame();
  }, []);

  const currentQuestion = questionsData[currentLevel];

  const handleOptionClick = (option: QuestionOption) => {
    if (isAnswered) return;
    setSelectedOption(option);
    setIsAnswered(true);
    if (option.correct) {
      setScore((previousScore) => previousScore + 10);
    }
  };

  const handleNext = () => {
    setIsAnswered(false);
    setSelectedOption(null);
    if (currentLevel < questionsData.length - 1) {
      setCurrentLevel(currentLevel + 1);
    } else {
      setGameComplete(true);
    }
  };

  const restartGame = () => {
    setCurrentLevel(0);
    setScore(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setGameComplete(false);
  };

  // Tinh toan part tram tien trinh receive vat vuot me cung
  const progressPercentage = questionsData.length > 0
    ? (currentLevel / questionsData.length) * 100
    : 0;

  if (loading) {
    return <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">Currently loading questions from Firebase...</div>;
  }

  if (loadError || questionsData.length === 0) {
    return <div className="min-h-screen bg-slate-900 text-red-400 flex items-center justify-center p-6">{loadError || 'No Punctuation Maze questions found in Firebase.'}</div>;
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans flex flex-col items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
        
        {/* Header game */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-wide !text-white"> PUNCTUATION MAZE</h1>
            <p className="text-xs text-indigo-200 mt-1">Master IELTS Grammar: Fix the Run-on Sentences</p>
          </div>
          <div className="text-right">
            <span className="bg-slate-900/50 px-3 py-1.5 rounded-full font-mono text-sm font-bold text-yellow-400">
              Score: {score}
            </span>
          </div>
        </div>

        {/* bar Me Cung Tien Trinh (Visual Maze Track) */}
        <div className="bg-slate-950 p-4 border-b border-slate-800">
          <div className="flex justify-between text-xs text-slate-400 mb-1 font-mono">
            <span>START</span>
            <span>LEVEL {currentLevel + 1} / {questionsData.length}</span>
            <span>IELTS BAND 9.0</span>
          </div>
          <div className="w-full bg-slate-800 h-4 rounded-full overflow-hidden relative border border-slate-700">
            <div 
              className="bg-gradient-to-r from-green-400 to-emerald-500 h-full transition-all duration-500 ease-out flex items-center justify-end pr-1"
              style={{ width: `${gameComplete ? 100 : progressPercentage}%` }}
            >
              {/* receive vat dai dien di chuyen */}
              <span className="text-xs">🏃‍♂</span>
            </div>
          </div>
        </div>

        {/* screen end */}
        {gameComplete ? (
          <div className="p-8 text-center space-y-6">
            <div className="text-6xl animate-bounce">🏆</div>
            <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
              Maze Completed!
            </h2>
            <p className="text-slate-300 max-w-md mx-auto">
              Congratulations! You have successfully navigated the punctuation maze and mastered the art of fixing run-on sentences. Your score reflects your understanding of proper sentence structure and punctuation usage.
            </p>
            <div className="bg-slate-900 p-4 rounded-xl max-w-xs mx-auto border border-slate-700">
              <span className="text-slate-400 block text-sm">Total Score</span>
              <span className="text-4xl font-mono font-bold text-green-400">{score} XP</span>
            </div>
            <button 
              onClick={restartGame}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-xl transition duration-200 transform hover:scale-105 shadow-lg"
            >
              Play Again
            </button>
          </div>
        ) : (
          /* Screen play game */
          <div className="p-6 space-y-6">
            
            {/* Chuong ngai vat question question */}
            <div className="space-y-3">
              <span className="inline-block bg-red-500/20 text-red-400 text-xs px-2.5 py-1 rounded-md font-semibold border border-red-500/30 uppercase tracking-wider">
                🛑 Error: Run-on Sentence
              </span>
              <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-700 font-medium text-lg leading-relaxed text-slate-200 italic">
                "{currentQuestion.sentence_runon}"
              </div>
              <div className="text-sm text-indigo-400 font-mono">
                Point of punctuation: <span className="underline font-bold text-white">{currentQuestion.target_blank}</span>
              </div>
            </div>

            {/* Cac nga duong lua select dau question */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {currentQuestion.options.map((option) => {
                let buttonStyle = "bg-slate-700/50 border-slate-600 hover:bg-slate-700 hover:border-slate-500 text-slate-200";
                
                if (isAnswered) {
                  if (option.correct) {
                    buttonStyle = "bg-emerald-600/30 border-emerald-500 text-emerald-300 cursor-default";
                  } else if (selectedOption?.id === option.id) {
                    buttonStyle = "bg-red-600/30 border-red-500 text-red-300 cursor-default";
                  } else {
                    buttonStyle = "opacity-40 bg-slate-800 border-slate-700 cursor-default";
                  }
                }

                return (
                  <button
                    key={option.id}
                    disabled={isAnswered}
                    onClick={() => handleOptionClick(option)}
                    className={`p-4 rounded-xl border-2 text-left transition duration-150 flex items-start space-x-3 font-medium text-base ${buttonStyle}`}
                  >
                    <span className="bg-slate-900/60 w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold border border-slate-700 shrink-0">
                      {option.id}
                    </span>
                    <span className="font-mono bg-slate-900/40 px-2 py-0.5 rounded text-yellow-400">{option.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Detailed Explanation & IELTS Scoring Criteria */}
            {isAnswered && (
              <div className={`p-4 rounded-xl border animate-fadeIn transition-all duration-300 ${
                selectedOption?.correct ? 'bg-emerald-950/40 border-emerald-800/60' : 'bg-red-950/40 border-red-800/60'
              }`}>
                <div className="flex items-center space-x-2 font-bold mb-1">
                  {selectedOption?.correct ? '✅ Successfully overcame the obstacle!' : '❌ Encountered a syntax error!'}
                </div>
                <p className="text-sm text-slate-300">{selectedOption?.explanation}</p>
                <p className="mt-3 text-sm text-indigo-300">
                  💡 IELTS Tip: {currentQuestion.skill_tip}
                </p>
              </div>
            )}

            {/* Dieu huong */}
            {isAnswered && (
              <button
                onClick={handleNext}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-xl transition duration-200 shadow-lg"
              >
                {currentLevel === questionsData.length - 1 ? 'View result' : 'Continue'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
