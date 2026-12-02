import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';

export const canSeedQuestions = async (collectionName) => {
  const [questionsSnapshot, settingsSnapshot] = await Promise.all([
    getDocs(collection(db, collectionName)),
    getDoc(doc(db, 'gameQuestionSettings', collectionName)),
  ]);

  return questionsSnapshot.empty && !settingsSnapshot.exists();
};
