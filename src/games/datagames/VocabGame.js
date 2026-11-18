import { db } from "../../firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";
import VocabGame from "../VocabGame";
// list vocabulary IELTS Task 2 (Formal vs Informal)
const VOCAB_BANK: VocabWord[] = [
  { text: 'Therefore', type: 'formal' },
  { text: 'Furthermore', type: 'formal' },
  { text: 'Consequently', type: 'formal' },
  { text: 'In addition', type: 'formal' },
  { text: 'Moreover', type: 'formal' },
  { text: 'However', type: 'formal' },
  { text: 'Nonetheless', type: 'formal' },
  { text: 'Substantial', type: 'formal' },
  { text: 'Implement', type: 'formal' },
  { text: 'Utilize', type: 'formal' },
  { text: 'Like', type: 'informal' },
  { text: 'So', type: 'informal' },
  { text: 'But', type: 'informal' },
  { text: 'Kids', type: 'informal' },
  { text: 'Guys', type: 'informal' },
  { text: 'Cop', type: 'informal' },
  { text: 'Cool', type: 'informal' },
  { text: 'Stuff', type: 'informal' },
  { text: 'Gonna', type: 'informal' },
  { text: 'Bad', type: 'informal' },
];

export const seedQuestions = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "VocabGamequestions"));
    if (!querySnapshot.empty) return; // If questions already exist, do not seed again
    
    for (const q of VocabWord) {
      await addDoc(collection(db, "VocabGamequestions"), q);
    }
    console.log("Successfully seeded Vocab Game questions to Firestore!");
  } catch (error) {
    console.error("Error seeding Vocab Game questions:", error);
  }
};
