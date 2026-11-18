import { db } from "../../firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";

export const GrammarSniperGame = [
  {
    id: 1,
    sentence: [
      { id: 1, text: "The", isWrong: false },
      { id: 2, text: "government", isWrong: false },
      { id: 3, text: "provide", isWrong: true, correctText: "provides", errorType: "Chia verb (subject so it)" },
      { id: 4, text: "free", isWrong: false },
      { id: 5, text: "education", isWrong: false },
      { id: 6, text: "for", isWrong: false },
      { id: 7, text: "an", isWrong: true, correctText: "the", errorType: "article (Xac dinh nhom doi tuong)" },
      { id: 8, text: "poor.", isWrong: false }
    ]
  },
  {
    id: 2,
    sentence: [
      { id: 1, text: "Many", isWrong: false },
      { id: 2, text: "childs", isWrong: true, correctText: "children", errorType: "Non countable noun" },
      { id: 3, text: "nowadays", isWrong: false },
      { id: 4, text: "spends", isWrong: true, correctText: "spend", errorType: "Chia verb (subject so nhieu)" },
      { id: 5, text: "too", isWrong: false },
      { id: 6, text: "much", isWrong: false },
      { id: 7, text: "time", isWrong: false },
      { id: 8, text: "on", isWrong: false },
      { id: 9, text: "screens.", isWrong: false }
    ]
  },
  {
    id: 3,
    sentence: [
      { id: 1, text: "University", isWrong: false },
      { id: 2, text: "graduates", isWrong: false },
      { id: 3, text: "faces", isWrong: true, correctText: "face", errorType: "Chia verb" },
      { id: 4, text: "a", isWrong: true, correctText: "an", errorType: "article a/an before a vowel" },
      { id: 5, text: "intense", isWrong: false },
      { id: 6, text: "competition", isWrong: false },
      { id: 7, text: "in", isWrong: false },
      { id: 8, text: "job", isWrong: false },
      { id: 9, text: "market.", isWrong: false }
    ]
  }
];

export const GrammarSniper_DATA = GrammarSniperGame;

export const seedQuestions = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "GrammarSniperGame"));
    if (!querySnapshot.empty) return; // If questions already exist, do not seed again
    
    for (const q of GrammarSniperGame) {
      await addDoc(collection(db, "GrammarSniperGame"), q);
    }
    console.log("Successfully seeded Grammar Sniper Game questions to Firestore!");
  } catch (error) {
    console.error("Error seeding Grammar Sniper Game questions:", error);
  }
};
