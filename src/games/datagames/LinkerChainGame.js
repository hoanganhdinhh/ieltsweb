import { db } from "../../firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";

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
    correctAnswers: ["Furthermore", "However"], // Dap an theo thu tu tu tren xuong
    explanations: [
      "Bo sung add mot error ich tuong dong voi question truoc (flexibility -> study at their own pace).",
      "Mo dau mot menh de tuong part, chuyen sang mat han che cua online learning."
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
      "Chi ra he qua truc continue cua viec tang nhiet do toan question (rising temperatures -> extreme weather).",
      "Dua ra ket luan hoac giai phap can thuc hien dua tren he qua vua neu."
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
      "Bo sung mot score tich cuc khac cua sac thue nay (generate revenue -> discourage consumption).",
      "correct de re huong sang goc nhin doi lap tu phia chu cua hang nho."
    ]
  }
];

export const seedQuestions = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "LinkerChainGame"));
    if (!querySnapshot.empty) return; // If questions already exist, do not seed again
    
    for (const q of LinkerChainGame) {
      await addDoc(collection(db, "LinkerChainGame"), q);
    }
    console.log("Successfully seeded Linker Chain Game questions to Firestore!");
  } catch (error) {
    console.error("Error seeding Linker Chain Game questions:", error);
  }
};
