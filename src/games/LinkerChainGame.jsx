import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { seedQuestions } from './datagames/LinkerChainGame';
import { collection, getDocs } from 'firebase/firestore';

export default function LinkerChainGame() {
  const [questionsBank, setQuestionsBank] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // save currently { blankIndex: "Tu noi" }
  const [isChecked, setIsChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const initGame = async () => {
      try {
        await seedQuestions();
        const snapshot = await getDocs(collection(db, 'LinkerChainGame'));
        const data = snapshot.docs
          .map((item) => ({ id: Number(item.data().id), ...item.data() }))
          .sort((first, second) => first.id - second.id);
        setQuestionsBank(data);
      } catch (error) {
        console.error('Error loading Linker Chain questions from Firebase:', error);
        setLoadError('Unable to load Linker Chain questions from Firebase.');
      } finally {
        setLoading(false);
      }
    };

    initGame();
  }, []);

  const currentQuestion = questionsBank[currentIdx];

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
    setIsChecked(true);
  };

  // Next question or finish game
  const handleNext = () => {
    setIsChecked(false);
    setSelectedAnswers({});
    
    if (currentIdx < questionsBank.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      setGameFinished(true);
    }
  };

  // Play again
  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedAnswers({});
    setIsChecked(false);
    setScore(0);
    setGameFinished(false);
  };

  if (loading) {
    return <div className="max-w-2xl mx-auto mt-10 p-8 text-center">Currently loading questions from Firebase...</div>;
  }

  if (loadError || !currentQuestion) {
    return <div className="max-w-2xl mx-auto mt-10 p-8 text-center text-red-600">{loadError || 'No Linker Chain questions found in Firebase.'}</div>;
  }

  // Tinh so luong o trong trong question hien load
  const blankCount = currentQuestion.sentences.length - 1;
  const isAllFilled = Object.keys(selectedAnswers).length === blankCount;

  if (gameFinished) {
    return (
      <div className="max-w-2xl mx-auto mt-10 p-8 bg-white rounded-2xl shadow-xl text-center font-sans">
        <h2 className="text-3xl font-bold text-indigo-600 mb-4">🏆 Game Completed!</h2>
        <p className="text-xl text-gray-700 mb-6">
          You have completed the Linking Words Chain game with a total score of: <strong className="text-2xl text-emerald-600">{score}/{questionsBank.length}</strong>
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
          <h1 className="text-2xl font-black text-slate-800 mt-2"> Linker Chain</h1>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-500 font-medium">Question: {currentIdx + 1}/{questionsBank.length}</p>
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
                  <option value="" disabled>-- Select word --</option>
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
            {currentIdx < questionsBank.length - 1 ? "Continue" : "View Result"}
          </button>
        )}
      </div>
    </div>
  );
}
