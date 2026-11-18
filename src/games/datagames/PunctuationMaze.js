import { db } from "../../firebase";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";
// data questions for the Punctuation Maze game
export const PunctuationMazeGame = [
  {
    id: 1,
    sentence_runon: "The government increased taxes on sugary drinks consumer behavior did not change immediately.",
    options: [
      { id: 'A', text: ", but", correct: true, explanation: "Use a comma + coordinating conjunction ('but') to connect two contrasting independent clauses." },
      { id: 'B', text: ";", correct: true, explanation: "Use a semicolon to join two closely related independent clauses without a conjunction." },
      { id: 'C', text: ".", correct: true, explanation: "Separating them into two complete simple sentences is the clearest way to fix a run-on sentence." },
      { id: 'D', text: ", hence", correct: false, explanation: "'Hence' is a conjunctive adverb and cannot follow a comma to join two independent clauses (Comma Splice error)." }
    ],
    target_blank: "drinks [ ... ] consumer",
    skill_tip: "In IELTS Writing, avoid using only a comma to join two independent clauses without a coordinating conjunction (and, but, so, yet...)."
  },
  {
    id: 2,
    sentence_runon: "Online learning offers flexibility students often lack the self-discipline required to succeed.",
    options: [
      { id: 'A', text: ", however,", correct: false, explanation: "'However' cannot be preceded by a comma to join two independent clauses. You must use a period or a semicolon." },
      { id: 'B', text: "; however,", correct: true, explanation: "Correct structure! A semicolon separates the two clauses, and 'however' is followed by a comma to show contrast." },
      { id: 'C', text: ". However,", correct: true, explanation: "Splitting into two separate sentences with 'However' starting the second sentence is a formal, high-scoring approach in IELTS." },
      { id: 'D', text: ", but", correct: true, explanation: "Properly uses a comma and the coordinating conjunction 'but' to connect two independent clauses." }
    ],
    target_blank: "flexibility [ ... ] students",
    skill_tip: "Conjunctive adverbs like 'however', 'therefore', and 'furthermore' require a semicolon before them or must start a new sentence to avoid punctuation errors."
  },
  {
    id: 3,
    sentence_runon: "Automation reduces production costs it also eliminates many entry-level jobs.",
    options: [
      { id: 'A', text: ";", correct: true, explanation: "Since the two clauses are balanced and complementary in meaning, using a semicolon is a strong, advanced choice." },
      { id: 'B', text: ", and it", correct: true, explanation: "Uses a comma + coordinating conjunction to add supplementary information." },
      { id: 'C', text: ",", correct: false, explanation: "Using only a comma between two independent clauses creates a serious Comma Splice error in IELTS." },
      { id: 'D', text: ". In addition, it", correct: true, explanation: "Separates the sentences and uses a conjunctive adverb to introduce the next idea." }
    ],
    target_blank: "costs [ ... ] it",
    skill_tip: "To achieve Band 7.0+ in Grammatical Range, use semicolons (;) flexibly for sentences with cause-and-effect or parallel relationships."
  }
];

export const seedQuestions = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "PunctuationMazeGame"));
    if (!querySnapshot.empty) return; // If questions already exist, do not seed again
    
    await Promise.all(
      PunctuationMazeGame.map((question) =>
        setDoc(doc(db, "PunctuationMazeGame", String(question.id)), question),
      ),
    );
    console.log("Successfully seeded Punctuation Maze Game questions to Firestore!");
  } catch (error) {
    console.error("Error seeding Sentence Scramble Game questions:", error);
  }
};
