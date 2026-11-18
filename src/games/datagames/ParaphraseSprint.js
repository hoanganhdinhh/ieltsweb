import { db } from "../../firebase";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";

export const ParaphraseSprintGame = [
  {
    id: 1,
    sentence: "The chart shows the number of people who visited New York between 2010 and 2020.",
    underlined: "shows the number of people who visited",
    options: [
      { text: "illustrates the influx of travellers to", isCorrect: true, band: "7.5+" },
      { text: "displays many persons go to", isCorrect: false, band: "5.5" },
      { text: "reveals the figures of human visiting", isCorrect: false, band: "6.0" },
      { text: "maps out the quantity of people arriving", isCorrect: false, band: "6.5" }
    ],
    explanation: "'Illustrates the influx of travellers to' is an advanced structure that serves as a sophisticated replacement for phrases indicating the number of visitors."
  },
  {
    id: 2,
    sentence: "Fossil fuels are running out, so we need to find alternative energy sources.",
    underlined: "are running out",
    options: [
      { text: "are becoming missing", isCorrect: false, band: "5.0" },
      { text: "are being depleted rapidly", isCorrect: true, band: "7.5+" },
      { text: "are finishing their amounts", isCorrect: false, band: "5.5" },
      { text: "go down to zero", isCorrect: false, band: "4.5" }
    ],
    explanation: "'Depleted' is a high-scoring academic vocabulary item for Task 2 compared to everyday phrasal verbs like 'run out'."
  },
  {
    id: 3,
    sentence: "The consumption of fast food increased sharply over the period.",
    underlined: "increased sharply",
    options: [
      { text: "went up highly", isCorrect: false, band: "5.5" },
      { text: "saw a dramatic growth", isCorrect: true, band: "7.0" },
      { text: "experienced a small rise", isCorrect: false, band: "6.0" },
      { text: "climbed step by step", isCorrect: false, band: "5.5" }
    ],
    explanation: "Transforming a [Verb + Adverb] structure into a [Verb + Adjective + Noun] phrase ('saw a dramatic growth') is a classic paraphrasing technique in Task 1."
  },
  {
    id: 4,
    sentence: "Governments should solve the problem of environmental pollution immediately.",
    underlined: "solve the problem of",
    options: [
      { text: "take care of the things about", isCorrect: false, band: "5.0" },
      { text: "clear the troubles of", isCorrect: false, band: "5.5" },
      { text: "adopt immediate measures to address", isCorrect: true, band: "8.0" },
      { text: "do something with", isCorrect: false, band: "4.5" }
    ],
    explanation: "'Adopt immediate measures to address' elevates argumentative writing by upgrading a simple verb into a formal academic collocation."
  }
];

export const seedQuestions = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "ParaphraseSprintGame"));
    if (!querySnapshot.empty) return; // If questions already exist, do not seed again
    
    await Promise.all(
      ParaphraseSprintGame.map((question) =>
        setDoc(doc(db, "ParaphraseSprintGame", String(question.id)), question),
      ),
    );
    console.log("Successfully seeded Paraphrase Sprint Game questions to Firestore!");
  } catch (error) {
    console.error("Error seeding Paraphrase Sprint Game questions:", error);
  }
};
