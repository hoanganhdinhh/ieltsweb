import { db } from "../../firebase";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";

const SAMPLE_PUZZLES = [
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

export const seedQuestions = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "ParagraphPuzzleGame"));
    if (!querySnapshot.empty) return; // If questions already exist, do not seed again
    
    await Promise.all(
      SAMPLE_PUZZLES.map((puzzle) =>
        setDoc(doc(db, "ParagraphPuzzleGame", String(puzzle.id)), puzzle),
      ),
    );
    console.log("Successfully seeded Paragraph Puzzle Game questions to Firestore!");
  } catch (error) {
    console.error("Error seeding Paragraph Puzzle Game questions:", error);
  }
};
