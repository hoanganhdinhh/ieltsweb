import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { seedQuestions } from './datagames/SentenceScramble';
import { collection, getDocs } from 'firebase/firestore';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { CheckCircle, AlertCircle, RefreshCw, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

// Ham tron random mang
const shuffleArray = (array) => {
  return [...array].sort(() => Math.random() - 0.5);
};

export default function SentenceScramble() {
  const [questions, setQuestions] = useState([]);
  const [currentLevel, setCurrentLevel] = useState(0);
  const [wordsPool, setWordsPool] = useState([]); // Manh ghep not yet select
  const [selectedWords, setSelectedWords] = useState([]); // Manh ghep da xep
  const [gameStatus, setGameStatus] = useState('playing'); // playing, correct, incorrect
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const sentenceData = questions[currentLevel];

  const initializeLevel = (question) => {
    if (!question) return;

    setWordsPool(shuffleArray(question.correctOrder));
    setSelectedWords([]);
    setGameStatus('playing');
  };

  useEffect(() => {
    const initGame = async () => {
      try {
        await seedQuestions();
        const querySnapshot = await getDocs(collection(db, 'SentenceScrambleGame'));
        const data = querySnapshot.docs
          .map((question) => ({ id: question.id, ...question.data() }))
          .sort((first, second) => Number(first.id) - Number(second.id));

        setQuestions(data);
        initializeLevel(data[0]);
      } catch (err) {
        console.error('Error loading Sentence Scramble questions from Firebase:', err);
        setLoadError('Unable to load Sentence Scramble questions from Firebase.');
      } finally {
        setLoading(false);
      }
    };

    initGame();
  }, []);

  const initLevel = () => initializeLevel(sentenceData);

  // Xu ly su kien khi end keo tha
  const onDragEnd = (result) => {
    const { source, destination } = result;

    // Neu tha ra ngoai vung hop le
    if (!destination) return;

    // create you sao cac mang state hien load
    const sourceList = source.droppableId === 'pool' ? [...wordsPool] : [...selectedWords];
    const destList = destination.droppableId === 'pool' ? [...wordsPool] : [...selectedWords];

    // delete item tu Position cu
    const [removed] = sourceList.splice(source.index, 1);

    // add item vao Position new
    if (source.droppableId === destination.droppableId) {
      sourceList.splice(destination.index, 0, removed);
      if (source.droppableId === 'pool') setWordsPool(sourceList);
      else setSelectedWords(sourceList);
    } else {
      destList.splice(destination.index, 0, removed);
      if (source.droppableId === 'pool') {
        setWordsPool(sourceList);
        setSelectedWords(destList);
      } else {
        setSelectedWords(sourceList);
        setWordsPool(destList);
      }
    }
  };

  // check dap an
  const checkAnswer = () => {
    const userSentence = selectedWords.join(' ');
    const correctSentence = sentenceData.correctOrder.join(' ');

    if (userSentence === correctSentence) {
      setGameStatus('correct');
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } else {
      setGameStatus('incorrect');
    }
  };

  const nextLevel = () => {
    if (currentLevel < questions.length - 1) {
      const nextIndex = currentLevel + 1;
      setCurrentLevel(nextIndex);
      initializeLevel(questions[nextIndex]);
    } else {
      alert("Chuc mung you da hoan bar tat ca cac question phuc!");
      setCurrentLevel(0);
      initializeLevel(questions[0]);
    }
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto p-6 text-center font-semibold">Loading questions from Firebase...</div>;
  }

  if (loadError || !sentenceData) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center text-red-600">
        {loadError || 'No Sentence Scramble questions found in Firebase.'}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-slate-50 rounded-xl shadow-md min-h-[500px] flex flex-col justify-between font-sans">
      {/* Header */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <span className="bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full">
            Currently question: {sentenceData.type}
          </span>
          <span className="text-gray-600 font-medium">Level: {currentLevel + 1}/{questions.length}</span>
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-6">
          Make the correct sentence by dragging and dropping the words in the right order.
        </h2>
      </div>

      {/* Vung keo tha Context */}
      <DragDropContext onDragEnd={onDragEnd}>
        {/* KHUNG TRONG DE THA VAO (Vung result) */}
        <div className="mb-8">
          <p className="text-sm text-gray-500 mb-2 font-medium">Your answer:</p>
          <Droppable droppableId="selected" direction="horizontal">
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`flex flex-wrap gap-2 p-4 min-h-[80px] border-2 border-dashed rounded-lg transition-colors ${
                  snapshot.isDraggingOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-white'
                }`}
              >
                {selectedWords.map((word, index) => (
                  <Draggable key={`sel-${word}-${index}`} draggableId={`sel-${word}-${index}`} index={index}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className="bg-blue-600 text-white px-3 py-2 rounded shadow-sm font-medium cursor-grab active:cursor-grabbing text-sm"
                      >
                        {word}
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
                {selectedWords.length === 0 && (
                  <span className="text-gray-400 text-sm self-center italic">Drag words here to arrange them in the correct order.</span>
                )}
              </div>
            )}
          </Droppable>
        </div>

        {/* KHO MANH GHEP (Vung Lua select) */}
        <div className="mb-6">
          <p className="text-sm text-gray-500 mb-2 font-medium">The pieces are jumbled up:</p>
          <Droppable droppableId="pool" direction="horizontal">
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`flex flex-wrap gap-2 p-4 min-h-[80px] rounded-lg border bg-slate-100 ${
                  snapshot.isDraggingOver ? 'bg-slate-200' : ''
                }`}
              >
                {wordsPool.map((word, index) => (
                  <Draggable key={`pool-${word}-${index}`} draggableId={`pool-${word}-${index}`} index={index}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className="bg-white text-gray-800 border border-gray-300 px-3 py-2 rounded shadow-sm text-sm font-medium cursor-grab hover:bg-gray-50"
                      >
                        {word}
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>
      </DragDropContext>

      {/* area thong bao va Nut dieu khien */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        {gameStatus === 'correct' && (
          <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg mb-4 flex items-start gap-3">
            <CheckCircle className="text-green-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-md">Correct! Sentence structure is good.</p>
              <p className="text-sm text-green-700 mt-1">{sentenceData.explanation}</p>
            </div>
          </div>
        )}

        {gameStatus === 'incorrect' && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg mb-4 flex items-center gap-3">
            <AlertCircle className="text-red-600 shrink-0" />
            <p className="font-medium text-sm">The answer is not correct. Please try again or adjust the position of the words.</p>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button
            onClick={initLevel}
            className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 text-sm transition"
          >
            <RefreshCw size={16} /> Play Again
          </button>
          
          {gameStatus !== 'correct' ? (
            <button
              onClick={checkAnswer}
              disabled={selectedWords.length === 0}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg font-bold hover:bg-blue-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Check Answer
            </button>
          ) : (
            <button
              onClick={nextLevel}
              className="bg-green-600 text-white px-5 py-2 rounded-lg font-bold hover:bg-green-700 text-sm flex items-center gap-2 transition"
            >
              Continue <Award size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
