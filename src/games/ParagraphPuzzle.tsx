import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { seedQuestions } from './datagames/ParagraphPuzzle';
import { collection, getDocs } from 'firebase/firestore';

// Define type for each sentence in the puzzle
interface SentenceItem {
  id: string;
  text: string;
  role: 'Topic Sentence' | 'Explanation' | 'Example' | 'Result';
}

// Define type for the entire puzzle
interface PuzzleData {
  id: number;
  topic: string;
  shuffledSentences: SentenceItem[];
  correctOrderIds: string[];
}

export const ParagraphPuzzle: React.FC = () => {
  const [puzzles, setPuzzles] = useState<PuzzleData[]>([]);
  const [currentPuzzleIndex, setCurrentPuzzleIndex] = useState(0);
  const [sentences, setSentences] = useState<SentenceItem[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const initGame = async () => {
      try {
        await seedQuestions();
        const snapshot = await getDocs(collection(db, 'ParagraphPuzzleGame'));
        const data = snapshot.docs
          .map((item) => ({ id: Number(item.data().id), ...item.data() } as PuzzleData))
          .sort((first, second) => first.id - second.id);

        setPuzzles(data);
        setSentences(data[0]?.shuffledSentences || []);
      } catch (error) {
        console.error('Error loading Paragraph Puzzle questions from Firebase:', error);
        setLoadError('Unable to load Paragraph Puzzle questions from Firebase.');
      } finally {
        setLoading(false);
      }
    };

    initGame();
  }, []);

  const currentPuzzle = puzzles[currentPuzzleIndex];

  // Ham di chuyen question len/xuong hoac keo tha don gian bang button
  const moveSentence = (index: number, direction: 'up' | 'down') => {
    const updated = [...sentences];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= updated.length) return;

    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setSentences(updated);
    setIsSubmitted(false);
  };

  // Check answer
  const handleCheckAnswer = () => {
    const userOrder = sentences.map((s) => s.id);
    const correct =
      JSON.stringify(userOrder) === JSON.stringify(currentPuzzle.correctOrderIds);
    setIsSubmitted(true);
    setIsCorrect(correct);
  };

  const handleNextPuzzle = () => {
    const nextIndex = (currentPuzzleIndex + 1) % puzzles.length;
    setCurrentPuzzleIndex(nextIndex);
    setSentences(puzzles[nextIndex].shuffledSentences);
    setIsSubmitted(false);
    setIsCorrect(false);
  };

  if (loading) {
    return <div style={{ maxWidth: '600px', margin: '20px auto', textAlign: 'center', padding: '20px', fontFamily: 'sans-serif' }}>Currently loading puzzles from Firebase...</div>;
  }

  if (loadError || !currentPuzzle) {
    return <div style={{ maxWidth: '600px', margin: '20px auto', textAlign: 'center', color: 'red', padding: '20px', fontFamily: 'sans-serif' }}>{loadError || 'No Paragraph Puzzle questions found in Firebase.'}</div>;
  }

  return (
    <div style={{ maxWidth: '600px', margin: '20px auto', fontFamily: 'sans-serif', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Paragraph Puzzle - practice IELTS Writing</h2>
      <p><strong>Topic:</strong> {currentPuzzle.topic}</p>
      <p style={{ fontSize: '14px', color: '#555' }}>
        Correct structure: <strong>Topic Sentence → Explanation → Example → Result</strong>
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', margin: '20px 0' }}>
        {sentences.map((item, index) => (
          <div
            key={item.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '6px',
              backgroundColor: '#f9f9f9',
            }}
          >
            <div style={{ flex: 1, marginRight: '10px' }}>
              <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#0066cc', display: 'block', marginBottom: '4px' }}>
                Question #{index + 1}
              </span>
              <span>{item.text}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <button
                onClick={() => moveSentence(index, 'up')}
                disabled={index === 0}
                style={{ cursor: 'pointer', padding: '4px 8px' }}
              >
                ▲
              </button>
              <button
                onClick={() => moveSentence(index, 'down')}
                disabled={index === sentences.length - 1}
                style={{ cursor: 'pointer', padding: '4px 8px' }}
              >
                ▼
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleCheckAnswer}
        style={{
          padding: '10px 20px',
          backgroundColor: '#0070f3',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontWeight: 'bold',
        }}
      >
        Submit
      </button>

      {isSubmitted && (
        <div style={{ marginTop: '15px', padding: '10px', borderRadius: '4px', backgroundColor: isCorrect ? '#d4edda' : '#f8d5d5', color: isCorrect ? '#155724' : '#721c24' }}>
          {isCorrect
            ? '🎉 Correct! You have arranged the sentences in the correct structure.'
            : '❌ Incorrect. Please arrange the sentences in the correct structure.'}
        </div>
      )}

      {isSubmitted && isCorrect && puzzles.length > 1 && (
        <button
          onClick={handleNextPuzzle}
          style={{
            marginTop: '10px',
            padding: '10px 20px',
            backgroundColor: '#16a34a',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          Next Puzzle
        </button>
      )}
    </div>
  );
};
