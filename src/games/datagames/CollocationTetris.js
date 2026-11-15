import { collection, addDoc, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';

export const COLLOCATION_DATA = [
  {
    id: 'issue',
    noun: 'ISSUE / PROBLEM',
    matches: [
      { adjectiveOrVerb: 'Exacerbate', type: 'Verb', meaning: 'Lam tram trong hon' },
      { adjectiveOrVerb: 'Address', type: 'Verb', meaning: 'Giai quyet' },
      { adjectiveOrVerb: 'Pressing', type: 'Adj', meaning: 'Cap bach' },
      { adjectiveOrVerb: 'Perennial', type: 'Adj', meaning: 'Keo dai, muon thuo' },
    ],
  },
  {
    id: 'change',
    noun: 'CHANGE / EFFECT',
    matches: [
      { adjectiveOrVerb: 'Precipitate', type: 'Verb', meaning: 'Fast' },
      { adjectiveOrVerb: 'Profound', type: 'Adj', meaning: 'A deep or significant impact' },
      { adjectiveOrVerb: 'Irreversible', type: 'Adj', meaning: 'Cannot be reversed' },
      { adjectiveOrVerb: 'Mitigate', type: 'Verb', meaning: 'Decrease' },
    ],
  },
  {
    id: 'evidence',
    noun: 'EVIDENCE / DATA',
    matches: [
      { adjectiveOrVerb: 'Substantiate', type: 'Verb', meaning: 'Chung minh, lam ro' },
      { adjectiveOrVerb: 'Empirical', type: 'Adj', meaning: 'Dua tren thuc te' },
      { adjectiveOrVerb: 'Compelling', type: 'Adj', meaning: 'Thuyet phuc' },
      { adjectiveOrVerb: 'Corroborate', type: 'Verb', meaning: 'Xac thuc' },
    ],
  },
];

export const seedCollocationData = async () => {
  const snapshot = await getDocs(collection(db, 'collocationTetris'));
  if (!snapshot.empty) return;

  await Promise.all(
    COLLOCATION_DATA.map((column) => addDoc(collection(db, 'collocationTetris'), column)),
  );
  console.log('Successfully seeded Collocation Tetris data to Firestore!');
};