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
  getDoc,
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
    const subscriptionSnapshot = await getDoc(doc(db, "subscriptions", userId));
    const subscription = subscriptionSnapshot.exists() ? subscriptionSnapshot.data() : null;
    const expiration = subscription?.currentPeriodEnd;
    const expirationTime = expiration
      ? (expiration.toDate?.() || new Date(expiration)).getTime()
      : null;
    let hasActivePremium = Boolean(
      subscription?.plan === "premium" &&
      subscription.status === "active" &&
      (expirationTime === null || expirationTime > Date.now())
    );

    if (!subscriptionSnapshot.exists()) {
      const legacyTransactions = await getDocs(query(
        collection(db, "transactions"),
        where("userId", "==", userId)
      ));
      hasActivePremium = legacyTransactions.docs.some((transaction) => {
        const data = transaction.data();
        if ((data.status !== "paid" && data.status !== "approved") || data.plan !== "premium") return false;
        if (!data.currentPeriodEnd) return true;
        const legacyExpiration = data.currentPeriodEnd.toDate?.() || new Date(data.currentPeriodEnd);
        return legacyExpiration.getTime() > Date.now();
      });
    }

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
    const currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    
    // Keep payment history in transactions and the current plan in subscriptions.
    const txRef = doc(db, "transactions", txId);
    batch.update(txRef, {
      status: "paid",
      paidAt: serverTimestamp(),
    });

    const subscriptionRef = doc(db, "subscriptions", userId);
    batch.set(subscriptionRef, {
      userId,
      plan: "premium",
      status: "active",
      currentPeriodEnd,
      transactionId: txId,
      updatedAt: serverTimestamp(),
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
