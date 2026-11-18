import { db } from "../../firebase";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";

const LinkerChainGame = [
  {
    id: 1,
    topic: "Technology in Education",
    sentences: [
      "Online learning platforms offer students unprecedented flexibility in terms of schedule and location.",
      "_______, they can study at their own pace and balance their personal commitments.",
      "_______, the lack of face-to-face interaction can sometimes lead to feelings of isolation and a drop in motivation."
    ],
    options: ["Furthermore", "However", "Consequently"],
    correctAnswers: ["Furthermore", "However"], // Answers in order from top to bottom
    explanations: [
      "Adds a similar benefit to the previous sentence (flexibility -> study at their own pace).",
      "Introduces a contrasting clause, shifting to the drawback of online learning."
    ]
  },
  {
    id: 2,
    topic: "Environmental Science",
    sentences: [
      "Global temperatures are rising at an alarming rate due to greenhouse gas emissions.",
      "_______, extreme weather events such as droughts and severe floods are becoming more frequent.",
      "_______, international governments must urgently enforce stricter carbon tax policies to mitigate this crisis."
    ],
    options: ["Consequently", "Therefore", "However"],
    correctAnswers: ["Consequently", "Therefore"],
    explanations: [
      "Indicates a direct consequence of rising global temperatures (rising temperatures -> extreme weather).",
      "Presents a conclusion or necessary solution based on the previously stated consequence."
    ]
  },
  {
    id: 3,
    topic: "Public Health & Economy",
    sentences: [
      "Imposing a heavy tax on sugary drinks can generate substantial revenue for public healthcare systems.",
      "_______, it discourages daily consumption of unhealthy products among teenagers.",
      "_______, small business owners argue that this policy could severely reduce their profit margins."
    ],
    options: ["In addition", "On the other hand", "Therefore"],
    correctAnswers: ["In addition", "On the other hand"],
    explanations: [
      "Adds another positive point about this tax (generate revenue -> discourage consumption).",
      "Used to shift to an opposing perspective from small business owners."
    ]
  }
];


export const seedQuestions = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "LinkerChainGame"));
    if (!querySnapshot.empty) return; // If questions already exist, do not seed again
    
    await Promise.all(
      LinkerChainGame.map((question) =>
        setDoc(doc(db, "LinkerChainGame", String(question.id)), question),
      ),
    );
    console.log("Successfully seeded Linker Chain Game questions to Firestore!");
  } catch (error) {
    console.error("Error seeding Linker Chain Game questions:", error);
  }
};
