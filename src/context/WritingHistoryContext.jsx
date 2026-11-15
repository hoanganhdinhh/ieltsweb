import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './AuthContext';

const WritingHistoryContext = createContext(null);

export function WritingHistoryProvider({ children }) {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setHistory([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const historyQuery = query(
      collection(db, 'users', user.uid, 'writingHistory'),
      orderBy('createdAt', 'desc'),
      limit(20),
    );

    const unsubscribe = onSnapshot(
      historyQuery,
      (snapshot) => {
        setHistory(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
        setLoading(false);
      },
      (error) => {
        console.error('not the load lich su IELTS Writing:', error);
        setHistory([]);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user]);

  const saveWritingHistory = useCallback(async (submission) => {
    if (!user) {
      throw new Error('you can sign in de save lich su cham score.');
    }

    await addDoc(collection(db, 'users', user.uid, 'writingHistory'), {
      ...submission,
      userId: user.uid,
      createdAt: serverTimestamp(),
    });
  }, [user]);

  return (
    <WritingHistoryContext.Provider value={{ history, loading, saveWritingHistory }}>
      {children}
    </WritingHistoryContext.Provider>
  );
}

export function useWritingHistory() {
  const context = useContext(WritingHistoryContext);
  if (!context) {
    throw new Error('useWritingHistory phai duoc correct ben trong WritingHistoryProvider.');
  }
  return context;
}
