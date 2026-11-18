import { db } from "../../firebase";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";

// list vocabulary IELTS Task 2 (Formal vs Informal)
export const VOCAB_BANK = [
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
    if (!querySnapshot.empty) return;

    await Promise.all(
      VOCAB_BANK.map((word) =>
        setDoc(doc(db, "VocabGamequestions", `${word.type}-${word.text}`.replace(/\s+/g, "-").toLowerCase()), word),
      ),
    );
    console.log("Successfully seeded Vocab Game questions to Firestore!");
  } catch (error) {
    console.error("Error seeding Vocab Game questions:", error);
  }
};
