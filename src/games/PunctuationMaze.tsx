import React, { useState } from 'react';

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

// data question question chuan IELTS
const questionsData: Question[] = [
  {
    id: 1,
    sentence_runon: "The government increased taxes on sugary drinks consumer behavior did not change immediately.",
    options: [
      { id: 'A', text: ", but", correct: true, explanation: "correct dau phay + lien tu ket hop (but) de noi hai menh de doc lap co quan he doi lap." },
      { id: 'B', text: ";", correct: true, explanation: "correct dau cham phay de noi hai menh de doc lap co lien quan chat che ve nghia ma not can lien tu." },
      { id: 'C', text: ".", correct: true, explanation: "Tach bar hai question don hoan chinh la cach ro rang nhat de edit error run-on." },
      { id: 'D', text: ", hence", correct: false, explanation: "'Hence' la trang tu lien ket (conjunctive adverb), not the correct sau dau phay de noi hai menh de doc lap (error Comma Splice)." }
    ],
    target_blank: "drinks [ ... ] consumer",
    skill_tip: "Trong IELTS Writing, tranh correct dau phay de noi hai menh de doc lap neu not co lien tu (and, but, so, yet...)."
  },
  {
    id: 2,
    sentence_runon: "Online learning offers flexibility students often lack the self-discipline required to succeed.",
    options: [
      { id: 'A', text: ", however,", correct: false, explanation: "'However' not the correct dau phay forward de noi hai menh de doc lap. Phai correct dau cham hoac cham phay." },
      { id: 'B', text: "; however,", correct: true, explanation: "correct structure! Dau cham phay ngan cach 2 menh de, 'however' di kem dau phay de chi su doi lap." },
      { id: 'C', text: ". However,", correct: true, explanation: "Tach lam hai question rieng biet voi 'However' mo dau question thu hai la cach viet trang trong, rat an score IELTS." },
      { id: 'D', text: ", but", correct: true, explanation: "Su correct dau phay va lien tu 'but' de noi hai menh de doc lap mot cach hop le." }
    ],
    target_blank: "flexibility [ ... ] students",
    skill_tip: "Cac trang tu nhu 'however', 'therefore', 'furthermore' can co dau cham phay forward hoac correct dau question new de tranh error system."
  },
  {
    id: 3,
    sentence_runon: "Automation reduces production costs it also eliminates many entry-level jobs.",
    options: [
      { id: 'A', text: ";", correct: true, explanation: "Hai menh de can bang va bo sung y nghia cho nhau, correct dau cham phay la lua select nang cao rat tot." },
      { id: 'B', text: ", and it", correct: true, explanation: "correct dau phay + lien tu ket hop bo sung information." },
      { id: 'C', text: ",", correct: false, explanation: "Chi correct dau phay don thuan giua hai menh de doc lap create ra error Comma Splice cuc nghiem trong trong IELTS." },
      { id: 'D', text: ". In addition, it", correct: true, explanation: "Tach question va su correct trang tu lien ket de start Next question." }
    ],
    target_blank: "costs [ ... ] it",
    skill_tip: "De dat Band 7.0+ Grammatical Range, please su correct linh hoat dau cham phay (;) cho cac question co quan he nguyen receive - result hoac doi xung."
  }
];

export default function PunctuationMaze() {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<QuestionOption | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);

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
  const progressPercentage = ((currentLevel) / questionsData.length) * 100;

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans flex flex-col items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
        
        {/* Header game */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-wide">🧩 PUNCTUATION MAZE</h1>
            <p className="text-xs text-indigo-200 mt-1">Master IELTS Grammar: Fix the Run-on Sentences</p>
          </div>
          <div className="text-right">
            <span className="bg-slate-900/50 px-3 py-1.5 rounded-full font-mono text-sm font-bold text-yellow-400">
              Score: {score} XP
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
          /* screen play game */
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

            {/* explanation chi tiet & Tieu chuan cham score IELTS */}
            {isAnswered && (
              <div className={`p-4 rounded-xl border animate-fadeIn transition-all duration-300 ${
                selectedOption?.correct ? 'bg-emerald-950/40 border-emerald-800/60' : 'bg-red-950/40 border-red-800/60'
              }`}>
                <div className="flex items-center space-x-2 font-bold mb-1">
                  {selectedOption?.correct ? '✅ Vuot chuong ngai vat successful!' : '❌ Gap ngo cut (error ngu phap!)'}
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
                {currentLevel === questionsData.length - 1 ? 'View result' : 'Continue'} ➔
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
