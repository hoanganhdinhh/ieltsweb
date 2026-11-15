import React, { useState } from 'react';

// Dinh nghia kieu data cho mot question
interface SentenceItem {
  id: string;
  text: string;
  role: 'Topic Sentence' | 'Explanation' | 'Example' | 'Result';
}

// Dinh nghia data mot bai tap (Puzzle)
interface PuzzleData {
  id: number;
  topic: string;
  shuffledSentences: SentenceItem[];
  correctOrderIds: string[];
}

// data mau (you co the add nhieu question khac vao day)
const SAMPLE_PUZZLES: PuzzleData[] = [
  {
    id: 1,
    topic: 'IELTS Writing Task 2 - Technology',
    shuffledSentences: [
      {
        id: 's3',
        text: 'For instance, a survey by TechDaily showed that 70% of remote workers experience burnout due to constant connectivity.',
        role: 'Example',
      },
      {
        id: 's1',
        text: 'While digital devices enhance communication, they can paradoxically lead to social isolation.',
        role: 'Topic Sentence',
      },
      {
        id: 's4',
        text: 'Consequently, individuals often feel more lonely despite having hundreds of online friends.',
        role: 'Result',
      },
      {
        id: 's2',
        text: 'This happens because people replace face-to-face interactions with superficial screen time.',
        role: 'Explanation',
      },
    ],
    correctOrderIds: ['s1', 's2', 's3', 's4'], // Topic -> Explanation -> Example -> Result
  },
];

export const ParagraphPuzzle: React.FC = () => {
  const [currentPuzzleIndex, setCurrentPuzzleIndex] = useState(0);
  const [sentences, setSentences] = useState<SentenceItem[]>(
    SAMPLE_PUZZLES[0].shuffledSentences
  );
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const currentPuzzle = SAMPLE_PUZZLES[currentPuzzleIndex];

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
                question #{index + 1}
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
    </div>
  );
};
