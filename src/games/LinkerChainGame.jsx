import React, { useState } from 'react';

const QUESTIONS_BANK = [
  {
    id: 1,
    topic: "Technology in Education",
    sentences: [
      "Online learning platforms offer students unprecedented flexibility in terms of schedule and location.",
      "_______, they can study at their own pace and balance their personal commitments.",
      "_______, the lack of face-to-face interaction can sometimes lead to feelings of isolation and a drop in motivation."
    ],
    options: ["Furthermore", "However", "Consequently"],
    correctAnswers: ["Furthermore", "However"], // Answers in order from top to bottom
    explanations: [
      "Adds another similar benefit to the previous sentence (flexibility -> study at their own pace).",
      "Introduces a contrasting clause, shifting to the drawbacks of online learning."
    ]
  },
  {
    id: 2,
    topic: "Environmental Science",
    sentences: [
      "Global temperatures are rising at an alarming rate due to greenhouse gas emissions.",
      "_______, extreme weather events such as droughts and severe floods are becoming more frequent.",
      "_______, international governments must urgently enforce stricter carbon tax policies to mitigate this crisis."
    ],
    options: ["Consequently", "Therefore", "However"],
    correctAnswers: ["Consequently", "Therefore"],
    explanations: [
      "Indicates a direct consequence of rising global temperatures (rising temperatures -> extreme weather).",
      "Presents a logical conclusion or necessary solution based on the consequence just stated."
    ]
  },
  {
    id: 3,
    topic: "Public Health & Economy",
    sentences: [
      "Imposing a heavy tax on sugary drinks can generate substantial revenue for public healthcare systems.",
      "_______, it discourages daily consumption of unhealthy products among teenagers.",
      "_______, small business owners argue that this policy could severely reduce their profit margins."
    ],
    options: ["In addition", "On the other hand", "Therefore"],
    correctAnswers: ["In addition", "On the other hand"],
    explanations: [
      "Adds another positive aspect of this tax policy (generate revenue -> discourage consumption).",
      "Used to pivot to an opposing perspective from small business owners."
    ]
  }
];

export default function LinkerChainGame() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // save currently { blankIndex: "Tu noi" }
  const [isChecked, setIsChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);

  const currentQuestion = QUESTIONS_BANK[currentIdx];

  // Xu ly khi nguoi correct Choose a linking word tha vao o trong
  const handleSelectOption = (blankIdx, option) => {
    if (isChecked) return;
    setSelectedAnswers({
      ...selectedAnswers,
      [blankIdx]: option
    });
  };

  // Check answers
  const handleCheck = () => {
    let allCorrect = true;
    currentQuestion.correctAnswers.forEach((correct, idx) => {
      if (selectedAnswers[idx] !== correct) {
        allCorrect = false;
      }
    });

    if (allCorrect) {
      setScore(score + 1);
    }
    setIsChecke(true);
  };

  // Next question or finish game
  const handleNext = () => {
    setIsChecked(false);
    setSelectedAnswers({});
    
    if (currentIdx < QUESTIONS_BANK.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      setGameFinished(true);
    }
  };

  // Play again
  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedAnswers({});
    setIsChecke(false);
    setScore(0);
    setGameFinishe(false);
  };

  // Tinh so luong o trong trong question hien load
  const blankCount = currentQuestion.sentences.length - 1;
  const isAllFilled = Object.keys(selectedAnswers).length === blankCount;

  if (gameFinished) {
    return (
      <div className="max-w-2xl mx-auto mt-10 p-8 bg-white rounded-2xl shadow-xl text-center font-sans">
        <h2 className="text-3xl font-bold text-indigo-600 mb-4">🏆 Game Completed!</h2>
        <p className="text-xl text-gray-700 mb-6">
          You have completed the Linking Words Chain game with a total score of: <strong className="text-2xl text-emerald-600">{score}/{QUESTIONS_BANK.length}</strong>
        </p>
        <button
          onClick={handleRestart}
          className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow hover:bg-indigo-700 transition"
        >
          Play again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto mt-8 p-6 bg-slate-50 rounded-2xl shadow-lg border border-slate-200 font-sans">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-200 pb-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 px-2.5 py-1 rounded-full">
            IELTS Coherence & Cohesion
          </span>
          <h1 className="text-2xl font-black text-slate-800 mt-2">🔗 Linker Chain — Xich Tu Noi</h1>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-500 font-medium">Question: {currentIdx + 1}/{QUESTIONS_BANK.length}</p>
          <p className="text-sm font-bold text-emerald-600">Score: {score}</p>
        </div>
      </div>

      {/* Topic Hint */}
      <div className="mb-4 text-sm italic text-indigo-600 font-semibold">
        Topic: {currentQuestion.topic}
      </div>

      {/* Paragraph Context */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm leading-relaxed text-slate-700 text-lg space-y-4 mb-6">
        {currentQuestion.sentences.map((sentence, idx) => {
          if (idx === 0) return <p key={idx}>{sentence}</p>;
          
          const blankIdx = idx - 1;
          const currentSelection = selectedAnswers[blankIdx];
          const isCorrect = currentSelection === currentQuestion.correctAnswers[blankIdx];
          
          // Tach question de chen o Input Dropdown truc quan
          const parts = sentence.split("_______");

          return (
            <p key={idx} className="flex flex-wrap items-center gap-2">
              {parts[0]}
              <span className="inline-block relative min-w-[140px]">
                <select
                  disabled={isChecked}
                  value={currentSelection || ""}
                  onChange={(e) => handleSelectOption(blankIdx, e.target.value)}
                  className={`w-full px-3 py-1.5 font-bold border-2 rounded-lg cursor-pointer transition appearance-none text-center
                    ${!currentSelection ? 'border-dashed border-indigo-400 text-indigo-500 bg-indigo-50/50' : ''}
                    ${currentSelection && !isChecked ? 'border-indigo-600 text-indigo-600 bg-white' : ''}
                    ${isChecked && isCorrect ? 'border-emerald-500 text-emerald-700 bg-emerald-50' : ''}
                    ${isChecked && !isCorrect ? 'border-rose-500 text-rose-700 bg-rose-50' : ''}
                  `}
                >
                  <option value="" disabled>-- select tu noi --</option>
                  {currentQuestion.options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </span>
              {parts[1]}
            </p>
          );
        })}
      </div>

      {/* explanation chi tiet sau khi check */}
      {isChecked && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
          <h4 className="font-bold text-amber-900 text-sm mb-1">💡 Explanation:</h4>
          {currentQuestion.explanations.map((exp, i) => (
            <div key={i} className="text-sm text-slate-700 flex gap-2">
              <span className="font-bold text-indigo-600">Position {i + 1}:</span>
              <span>
                Correct answer is <strong>{currentQuestion.correctAnswers[i]}</strong>. {exp}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Bang dieu khien button */}
      <div className="flex justify-end gap-3">
        {!isChecked ? (
          <button
            onClick={handleCheck}
            disabled={!isAllFilled}
            className={`px-6 py-2.5 font-bold rounded-lg shadow-sm transition
              ${isAllFilled 
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'}
            `}
          >
            Submit
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="px-6 py-2.5 bg-emerald-600 text-white font-bold rounded-lg shadow-sm hover:bg-emerald-700 transition"
          >
            {currentIdx < QUESTIONS_BANK.length - 1 ? "Continue ➜" : "View Result"}
          </button>
        )}
      </div>
    </div>
  );
}
