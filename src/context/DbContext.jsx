// DbContext.jsx
import { createContext, useContext } from "react";
import { db } from "../firebase";
import { 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  writeBatch, 
  updateDoc,
  serverTimestamp,
  getDocs,
  query,
  where
} from "firebase/firestore";

const DbContext = createContext();

export const DbProvider = ({ children }) => {
  
  // 1. Khoi create account user new (Mac dinh Free)
  const initUser = async (uid, email) => {
    const userRef = doc(db, "users", uid);
    return await setDoc(userRef, {
      email,
      role: "free",
      createdAt: serverTimestamp(),
    });
  };

  // 2. Khach send request duyet bank transfer (create don pending)
  const createQrTransaction = async (userId, email, amount) => {
    const snapshot = await getDocs(query(
      collection(db, "transactions"),
      where("userId", "==", userId)
    ));
    const hasActivePremium = snapshot.docs.some((transaction) => {
      const data = transaction.data();
      if (data.status !== "paid" && data.status !== "approved") return false;
      if (!data.currentPeriodEnd) return true;
      const expiration = data.currentPeriodEnd.toDate?.() || new Date(data.currentPeriodEnd);
      return expiration.getTime() > Date.now();
    });

    if (hasActivePremium) {
      throw new Error("Premium subscription is still active.");
    }

    return await addDoc(collection(db, "transactions"), {
      userId,
      userEmail: email,
      amount,
      plan: "premium",
      planName: "Premium",
      type: "qr_code",
      status: "pending", // currently cho admin check account bank
      createdAt: serverTimestamp(),
    });
  };

  // 3. ADMIN bam duyet don: upgrade user va Doi status don cung luc
  const approvePremiumPayment = async (txId, userId) => {
    const batch = writeBatch(db);
    
    // update status hoa don bar approved
    const txRef = doc(db, "transactions", txId);
    batch.update(txRef, {
      status: "paid",
      paidAt: serverTimestamp(),
      subscriptionStatus: "active",
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });

    // upgrade permission nguoi correct len premium
    const userRef = doc(db, "users", userId);
    batch.update(userRef, { 
      role: "premium",
      paymentMethod: "qr_code",
      premiumAt: serverTimestamp()
    });

    return await batch.commit();
  };

  // 4. ADMIN bam tu play don (Neu khach bam lui, not chuyen tien)
  const rejectTransaction = async (txId) => {
    const txRef = doc(db, "transactions", txId);
    return await updateDoc(txRef, { status: "rejected" });
  };

  return (
    <DbContext.Provider value={{ 
      initUser, 
      createQrTransaction, 
      approvePremiumPayment, 
      rejectTransaction 
    }}>
      {children}
    </DbContext.Provider>
  );
};

export const useDbContext = () => useContext(DbContext);
