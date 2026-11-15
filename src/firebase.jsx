import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCTlcnM2giVpIovjvCiOecnxCmfmlgNp-4",
  authDomain: "test-64062.firebaseapp.com",
  projectId: "test-64062",
  storageBucket: "test-64062.firebasestorage.app",
  messagingSenderId: "586476874439",
  appId: "1:586476874439:web:73cae7cb4843517af1ece2"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const adminCreatorApp = initializeApp(firebaseConfig, "admin-creator");
export const adminCreatorAuth = getAuth(adminCreatorApp);
export const db = getFirestore(app); // correct de save tru/doi chieu OTP tam thoi
export const storage = getStorage(app);
