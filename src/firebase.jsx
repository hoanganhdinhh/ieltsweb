import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// const firebaseConfig = {
//   apiKey: "AIzaSyCTlcnM2giVpIovjvCiOecnxCmfmlgNp-4",
//   authDomain: "test-64062.firebaseapp.com",
//   projectId: "test-64062",
//   storageBucket: "test-64062.firebasestorage.app",
//   messagingSenderId: "586476874439",
//   appId: "1:586476874439:web:73cae7cb4843517af1ece2"
// };

const firebaseConfig = {
  apiKey: "AIzaSyC3-UC4y2zWBhcKxg0I-yi_27W3JYQIDf0",
  authDomain: "ieltsengine-final.firebaseapp.com",
  projectId: "ieltsengine-final",
  storageBucket: "ieltsengine-final.firebasestorage.app",
  messagingSenderId: "1086895826267",
  appId: "1:1086895826267:web:2dda9afe942d2567c7a67e"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const adminCreatorApp = initializeApp(firebaseConfig, "admin-creator");
export const adminCreatorAuth = getAuth(adminCreatorApp);
export const db = getFirestore(app); // Initialize Firestore database
export const storage = getStorage(app);
