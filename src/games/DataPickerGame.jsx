import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { seedQuestions } from './datagames/PickerGame';
import { collection, getDocs, addDoc, query, orderBy, limit, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { Timer, Award, AlertCircle, CheckCircle, XCircle, ArrowRight, Trophy } from 'lucide-react';

// Khoi create ChartJS
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

const TIME_LIMIT = 15;

const DataPickerGame = () => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [loading, setLoading] = useState(true);
  const [isFinished, setIsFinished] = useState(false);
  const [username, setUsername] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    const initGame = async () => {
      try {
        await seedQuestions();
        const querySnapshot = await getDocs(collection(db, "questions"));
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setQuestions(data);
        setLoading(false);
      } catch (err) {
        console.error("error load Firebase: ", err);
        setLoading(false);
      }
    };
    initGame();
  }, []);

  useEffect(() => {
    if (!isFinished) return;
    const q = query(collection(db, "leaderboard"), orderBy("score", "desc"), limit(5));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const records = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLeaderboar(records);
    });
    return () => unsubscribe();
  }, [isFinished]);

  useEffect(() => {
    if (loading || isFinished || selectedAnswer !== null) return;
    if (timeLeft === 0) {
      handleChoice(null);
      return;
    }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, selectedAnswer, loading, isFinished]);

  if (loading) {
    return <div style={{ padding: '50px', textAlign: 'center', fontSize: '20px', fontWeight: 'bold' }}>currently ket noi kho so lieu Firebase...</div>;
  }

  const currentQ = questions[currentIndex];

  if (!currentQ) {
    return <div style={{ padding: '50px', textAlign: 'center', color: 'red' }}>not tim thay question question tu Firebase!</div>;
  }

  const chartData = {
    labels: currentQ.labels || [],
    datasets: (currentQ.datasets || []).map(dataset => ({
      ...dataset,
      borderColor: '#3b82f6',
      backgroundColor: currentQ.type === 'pie' 
        ? ['#f87171', '#60a5fa', '#34d399', '#fbbf24'] 
        : 'rgba(59, 130, 246, 0.2)',
      borderWidth: 2,
    }))
  };

  const handleChoice = (userChoice) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(userChoice);
    if (userChoice === currentQ.isTrue) setScore(prev => prev + 10);
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setTimeLeft(TIME_LIMIT);
    } else {
      setIsFinished(true);
    }
  };

  const resetGame = () => {
    setCurrentIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setTimeLeft(TIME_LIMIT);
    setIsFinished(false);
    setIsSaved(false);
    setUsername("");
  };

  const handleSaveScore = async () => {
    if (!username.trim()) return alert("Enter your name");
    try {
      await addDoc(collection(db, "leaderboard"), {
        name: username,
        score: score,
        createdAt: serverTimestamp()
      });
      setIsSave(true);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f1f5f9', padding: '20px', boxSizing: 'border-box' }}>
      <div style={{ width: '100%', maxWidth: '600px', backgroundColor: '#ffffff', borderRadius: '12px', border: '3px solid red', overflow: 'hidden', padding: '15px' }}>
        
        {/* Khoi Header */}
        <div style={{ backgroundColor: '#0f172a', color: '#ffffff', padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award style={{ color: '#fbbf24', width: '20px', height: '20px' }} />
            <span style={{ fontWeight: 'bold' }}>DATA PICKER • TASK 1</span>
          </div>
          <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
            <span>Question: {currentIndex + 1}/{questions.length} | </span>
            <span>Score: {score}</span>
          </div>
        </div>

        {isFinished ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>
            <h2>Total Score: {score} PTS</h2>
            <button onClick={resetGame} style={{ padding: '10px 20px', backgroundColor: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Play Again</button>
          </div>
        ) : (
          <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            
            {/* Bo Dem Gio */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Timer style={{ width: '18px', height: '18px' }} />
              <div style={{ width: '100%', backgroundColor: '#e2e8f0', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', backgroundColor: '#3b82f6', width: `${(timeLeft / TIME_LIMIT) * 100}%`, transition: 'width 1s linear' }}></div>
              </div>
              <span style={{ fontWeight: 'bold', fontSize: '14px' }}>{timeLeft}s</span>
            </div>

            {/* Khoi Bieu Do */}
            <div style={{ border: '2px dashed blue', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '8px', position: 'relative' }}>
              <span style={{ position: 'absolute', top: '5px', right: '5px', backgroundColor: '#fef3c7', fontSize: '11px', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                Don vi: {currentQ.unit}
              </span>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#64748b' }}>{currentQ.title}</h4>
              <div style={{ height: '200px', width: '100%', position: 'relative' }}>
                {currentQ.type === 'line' && <Line data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />}
                {currentQ.type === 'bar' && <Bar data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />}
                {currentQ.type === 'pie' && <Pie data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />}
              </div>
            </div>

            {/* Khoi receive Dinh */}
            <div style={{ backgroundColor: '#eff6ff', borderLeft: '4px solid #3b82f6', padding: '12px', borderRadius: '4px' }}>
              <strong style={{ fontSize: '12px', color: '#1e3a8a', display: 'block' }}>receive DINH system:</strong>
              <p style={{ margin: '5px 0 0 0', fontStyle: 'italic', fontWeight: '600' }}>"{currentQ.statement}"</p>
            </div>

            {/* Khoi button */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button disabled={selectedAnswer !== null} onClick={() => handleChoice(true)} style={{ padding: '12px', fontWeight: 'bold', borderRadius: '8px', border: '1px solid #a7f3d0', backgroundColor: '#ecfdf5', color: '#047857', cursor: 'pointer' }}>
                correct (True)
              </button>
              <button disabled={selectedAnswer !== null} onClick={() => handleChoice(false)} style={{ padding: '12px', fontWeight: 'bold', borderRadius: '8px', border: '1px solid #fecdd3', backgroundColor: '#fff5f5', color: '#be123c', cursor: 'pointer' }}>
                incorrect (False)
              </button>
            </div>

            {/* Khoi explanation */}
            {selectedAnswer !== null && (
              <div style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc' }}>
                <p style={{ margin: '0 0 10px 0', fontSize: '14px' }}><strong>explanation:</strong> {currentQ.explanation}</p>
                <button onClick={handleNext} style={{ width: '100%', padding: '10px', backgroundColor: '#1e293b', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                   Next Question →
                </button>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
};

export default DataPickerGame;
