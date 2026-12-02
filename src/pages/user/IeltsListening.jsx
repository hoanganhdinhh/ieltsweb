import { useEffect, useMemo, useState } from 'react';
import { addDoc, collection, getDocs, serverTimestamp } from 'firebase/firestore';
import { IconCheck, IconHeadphones, IconListCheck, IconPlayerPlay, IconRefresh, IconSend, IconWaveSine } from '@tabler/icons-react';
import { db } from '../../firebase';
import './IeltsListening.css';

export default function IeltsListening() {
  const [currentTestId, setCurrentTestId] = useState('');
  const [tests, setTests] = useState([]);
  const [testData, setTestData] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const fetchTestData = async () => {
      setLoading(true);
      try {
        const snapshot = await getDocs(collection(db, 'listening_tests'));
        const loadedTests = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));
        setTests(loadedTests);
        if (loadedTests.length > 0) {
          setCurrentTestId((current) => current || loadedTests[0].id);
        }
      } catch (error) {
        console.error('Error fetching listening tests:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTestData();
  }, []);

  useEffect(() => {
    if (!currentTestId) return;
    const selectedTest = tests.find((test) => test.id === currentTestId);
    setTestData(selectedTest || null);
    setUserAnswers({});
    setSubmitted(false);
  }, [currentTestId, tests]);

  const handleAnswerChange = (questionId, value) => {
    setUserAnswers((current) => ({ ...current, [questionId]: value }));
  };

  const score = useMemo(() => {
    if (!testData) return { correct: 0, total: 0 };
    const correct = testData.questions.filter((question) => (
      userAnswers[question.id]?.trim().toLowerCase() === question.correctAnswer?.trim().toLowerCase()
    )).length;
    return { correct, total: testData.questions.length };
  }, [testData, userAnswers]);

  const handleSubmit = async () => {
    setSubmitted(true);
    try {
      await addDoc(collection(db, 'listening_results'), {
        testId: currentTestId,
        userId: 'user_logged_in',
        answers: userAnswers,
        score: `${score.correct}/${score.total}`,
        submittedAt: serverTimestamp(),
      });
      window.alert(`Listening test submitted successfully: ${score.correct}/${score.total}`);
    } catch (error) {
      console.error('Error saving listening test result:', error);
    }
  };

  if (loading) return <div className="listening-state"><IconHeadphones size={27} /><p>Current test loading...</p></div>;
  if (!testData) {
    return (
      <div className="listening-state">
        <IconHeadphones size={27} />
        <p>{tests.length ? 'Choosing a listening test...' : 'No listening tests available. Please create a test in the admin panel.'}</p>
      </div>
    );
  }

  const answeredCount = Object.keys(userAnswers).length;

  return (
    <div className="listening-page">
      <header className="listening-header">
        <div className="listening-header__title">
          <div className="listening-header__icon"><IconHeadphones size={21} /></div>
          <div>
            <span>IELTS ACADEMIC LISTENING</span>
            <select className="listening-test-select" value={currentTestId} onChange={(event) => setCurrentTestId(event.target.value)} aria-label="Select Listening test">
              {tests.map((test) => <option value={test.id} key={test.id}>{test.title} ({test.id})</option>)}
            </select>
          </div>
        </div>
        <div className="listening-header__meta"><span><IconWaveSine size={16} /> Audio practice</span><span><IconListCheck size={16} /> {answeredCount}/{testData.questions.length} answered</span></div>
      </header>

      <div className="listening-layout">
        <section className="listening-content">
          <div className="listening-audio-card">
            <div className="listening-audio-card__heading"><div className="listening-audio-card__badge"><IconPlayerPlay size={17} /></div><div><span className="listening-kicker">LISTENING TRACK</span><h2>Listen and answer the questions</h2></div></div>
            <audio controls src={testData.audioUrl}>Your browser does not support the audio element.</audio>
            <div className="listening-audio-card__footer"><span><IconWaveSine size={15} /> Use headphones for a better experience</span><span>Track 01</span></div>
          </div>

          <div className="listening-questions-panel">
            <div className="listening-panel-heading"><div><span className="listening-kicker">QUESTIONS SHEET</span><h2>Follow the audio and complete each answer</h2></div><span className="listening-panel-count">{testData.questions.length} questions</span></div>
            <div className="listening-question-list">
              {testData.questions.map((question) => (
                <article className="listening-question-prompt" key={question.id}>
                  <div className="listening-question-prompt__number">{String(question.id).padStart(2, '0')}</div>
                  <div><span>{question.type === 'fill_blank' ? 'Fill in the blank' : 'Multiple choice'}</span><p>{question.questionText || `Question ${question.id}`}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="listening-answers">
          <div className="listening-panel-heading"><div><span className="listening-kicker">ANSWER SHEET</span><h2>Enter your answers</h2></div><span className="listening-panel-count">{answeredCount}/{testData.questions.length}</span></div>
          <div className="listening-answer-list">
            {testData.questions.map((question) => {
              const isCorrect = userAnswers[question.id]?.trim().toLowerCase() === question.correctAnswer?.trim().toLowerCase();
              return (
                <article className={`listening-answer ${submitted ? (isCorrect ? 'is-correct' : 'is-incorrect') : ''}`} key={question.id}>
                  <div className="listening-answer__number">{String(question.id).padStart(2, '0')}</div>
                  <div className="listening-answer__body"><label>Question {question.id}<input type="text" disabled={submitted} placeholder="Type your answer..." value={userAnswers[question.id] || ''} onChange={(event) => handleAnswerChange(question.id, event.target.value)} /></label>{submitted && <div className="listening-answer__result">{isCorrect ? <><IconCheck size={15} /> Correct</> : <>✕ Correct answer: <strong>{question.correctAnswer}</strong></>}</div>}</div>
                </article>
              );
            })}
          </div>
          <div className="listening-submit">
            {!submitted ? <button type="button" onClick={handleSubmit}><IconSend size={17} /> Submit answers <span>{answeredCount}/{testData.questions.length}</span></button> : <div className="listening-score"><div><strong>{score.correct}/{score.total}</strong><span>Your score</span></div><button type="button" onClick={() => { setSubmitted(false); setUserAnswers({}); }}><IconRefresh size={16} /> Try again</button></div>}
          </div>
        </section>
      </div>
    </div>
  );
}
