import { db } from "../../firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";

const SentenceScrambleGame = [
  {
    id: 1,
    type: "Inversion",
    correctOrder: ["Not only", "did the government", "implement stricter laws,", "but they also", "invested heavily in", "renewable energy sources."],
    explanation: "Combining an inversion structure with parallel structure effectively boosts your Grammatical Range score in IELTS Writing Task 2."
  },
  {
    id: 2,
    type: "Conditional Type 3",
    correctOrder: ["Had the local council", "allocated more funds", "to public infrastructure,", "the traffic congestion", "would have been", "mitigated significantly."],
    explanation: "Inverting a third conditional sentence (Had + S + V3) demonstrates sharp hypothetical reasoning."
  },
  {
    id: 3,
    type: "Complex Relative Clause",
    correctOrder: ["Rapid urbanization,", "which is driven by", "economic opportunities,", "poses a severe threat", "to the natural habitats", "surrounding major cities."],
    explanation: "Using a non-defining relative clause to seamlessly embed additional explanatory information."
  }
];

export const seedQuestions = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "SentenceScrambleGame"));
    if (!querySnapshot.empty) return; // If questions already exist, do not seed again
    
    for (const q of SentenceScrambleGame) {
      await addDoc(collection(db, "SentenceScrambleGame"), q);
    }
    console.log("Successfully seeded Sentence Scramble Game questions to Firestore!");
  } catch (error) {
    console.error("Error seeding Sentence Scramble Game questions:", error);
  }
};
