// src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [subscriptionPlan, setSubscriptionPlan] = useState('free');
  const [loading, setLoading] = useState(true);

  const refreshSubscription = async (currentUser = auth.currentUser) => {
    if (!currentUser) {
      setSubscriptionPlan('free');
      return;
    }

    try {
      const subscriptionDoc = await getDoc(doc(db, 'subscriptions', currentUser.uid));
      setSubscriptionPlan(subscriptionDoc.exists() ? subscriptionDoc.data().plan || 'free' : 'free');
    } catch (error) {
      console.error('not the check plan sign up:', error);
      setSubscriptionPlan('free');
    }
  };

  useEffect(() => {
    // Ham nay cua Firebase tu dong chay va giu status sign in ke ca khi F5 trang
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser) {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          const userData = userDoc.exists() ? userDoc.data() : {};
          setUser({ ...currentUser, avatarURL: userData.avatarURL || '' });
          setIsAdmin(userData.role === 'admin');
          await refreshSubscription(currentUser);
        } else {
          setUser(null);
          setIsAdmin(false);
          setSubscriptionPlan('free');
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
    setUser({ ...auth.currentUser, avatarURL: userData.avatarURL || '' });
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!user, isAdmin, user, logout, loading, subscriptionPlan, refreshSubscription, refreshUser }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
