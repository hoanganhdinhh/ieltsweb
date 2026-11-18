import { collection, doc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';

export const CollocationTetrisGame = [
  {
    id: 'issue',
    noun: 'ISSUE / PROBLEM',
    matches: [
      { adjectiveOrVerb: 'Exacerbate', type: 'Verb', meaning: 'To make a problem worse' },
      { adjectiveOrVerb: 'Address', type: 'Verb', meaning: 'To deal with or solve a problem' },
      { adjectiveOrVerb: 'Pressing', type: 'Adj', meaning: 'Urgent and needing immediate attention' },
      { adjectiveOrVerb: 'Perennial', type: 'Adj', meaning: 'Lasting for a very long time; recurring' },
    ],
  },
  {
    id: 'change',
    noun: 'CHANGE / EFFECT',
    matches: [
      { adjectiveOrVerb: 'Precipitate', type: 'Verb', meaning: 'To cause something to happen suddenly or quickly' },
      { adjectiveOrVerb: 'Profound', type: 'Adj', meaning: 'Having a deep or significant impact' },
      { adjectiveOrVerb: 'Irreversible', type: 'Adj', meaning: 'Impossible to change back or undo' },
      { adjectiveOrVerb: 'Mitigate', type: 'Verb', meaning: 'To reduce the severity or harmful effects' },
    ],
  },
  {
    id: 'evidence',
    noun: 'EVIDENCE / DATA',
    matches: [
      { adjectiveOrVerb: 'Substantiate', type: 'Verb', meaning: 'To provide evidence to prove or support a claim' },
      { adjectiveOrVerb: 'Empirical', type: 'Adj', meaning: 'Based on observation or practical experience' },
      { adjectiveOrVerb: 'Compelling', type: 'Adj', meaning: 'Convincing and persuasive' },
      { adjectiveOrVerb: 'Corroborate', type: 'Verb', meaning: 'To confirm or support with additional evidence' },
    ],
  },
];

export const COLLOCATION_DATA = CollocationTetrisGame;

export const seedQuestions = async () => {
  const snapshot = await getDocs(collection(db, 'CollocationTetrisGame'));
  if (!snapshot.empty) return;

  await Promise.all(
    CollocationTetrisGame.map((column) =>
      setDoc(doc(db, 'CollocationTetrisGame', column.id), column),
    ),
  );
  console.log('Successfully seeded Collocation Tetris data to Firestore!');
};