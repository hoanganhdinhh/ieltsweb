// src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, doc, getDocs, getDoc, query, where } from 'firebase/firestore';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [subscriptionPlan, setSubscriptionPlan] = useState('free');
  const [subscriptionExpiresAt, setSubscriptionExpiresAt] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshSubscription = async (currentUser = auth.currentUser) => {
    if (!currentUser) {
      setSubscriptionPlan('free');
      setSubscriptionExpiresAt(null);
      return;
    }

    try {
      const subscriptionSnapshot = await getDoc(doc(db, 'subscriptions', currentUser.uid));
      if (subscriptionSnapshot.exists()) {
        const subscription = subscriptionSnapshot.data();
        const expiration = subscription.currentPeriodEnd || null;
        const expirationTime = expiration
          ? (expiration.toDate?.() || new Date(expiration)).getTime()
          : null;
        const isActive = subscription.plan === 'premium' &&
          (subscription.status || 'active') === 'active' &&
          (expirationTime === null || expirationTime > Date.now());
        setSubscriptionPlan(isActive ? 'premium' : 'free');
        setSubscriptionExpiresAt(expiration);
        return;
      }

      // Older records stored subscription dates directly on paid transactions.
      const transactionsSnapshot = await getDocs(query(
        collection(db, 'transactions'),
        where('userId', '==', currentUser.uid)
      ));
      const paidTransactions = transactionsSnapshot.docs
        .map((transaction) => transaction.data())
        .filter((transaction) =>
          (transaction.status === 'paid' || transaction.status === 'approved') &&
          transaction.plan === 'premium'
        )
        .sort((first, second) => {
          const firstTime = first.paidAt?.toMillis?.() || first.createdAt?.toMillis?.() || 0;
          const secondTime = second.paidAt?.toMillis?.() || second.createdAt?.toMillis?.() || 0;
          return secondTime - firstTime;
        });

      if (paidTransactions.length > 0) {
        const latestTransaction = paidTransactions[0];
        const expiration = latestTransaction.currentPeriodEnd || null;
        const expirationTime = expiration
          ? (expiration.toDate?.() || new Date(expiration)).getTime()
          : null;
        const isExpired = expirationTime !== null && expirationTime <= Date.now();
        setSubscriptionPlan(isExpired ? 'free' : latestTransaction.plan || 'free');
        setSubscriptionExpiresAt(expiration);
        return;
      }

      setSubscriptionPlan('free');
      setSubscriptionExpiresAt(null);
    } catch (error) {
      console.error('not the check plan sign up:', error);
      setSubscriptionPlan('free');
      setSubscriptionExpiresAt(null);
    }
  };

  useEffect(() => {
    // Ham nay cua Firebase tu dong chay va giu status sign in ke ca khi F5 trang
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser) {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          const userData = userDoc.exists() ? userDoc.data() : {};
          setUser({ ...currentUser, ...userData, avatarURL: userData.avatarURL || '' });
          setIsAdmin(userData.role === 'admin');
          await refreshSubscription(currentUser);
        } else {
          setUser(null);
          setIsAdmin(false);
          setSubscriptionPlan('free');
          setSubscriptionExpiresAt(null);
        }
      } catch (error) {
        console.error('not the check permission admin:', error);
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const logout = () => signOut(auth);

  const refreshUser = async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
    const userData = userDoc.exists() ? userDoc.data() : {};
    setUser({ ...auth.currentUser, ...userData, avatarURL: userData.avatarURL || '' });
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!user, isAdmin, user, logout, loading, subscriptionPlan, subscriptionExpiresAt, refreshSubscription, refreshUser }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
