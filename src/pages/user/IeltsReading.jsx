import { useEffect, useMemo, useState } from 'react';
import { collection, addDoc, doc, getDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { IconBook2, IconCheck, IconClock, IconListCheck, IconRefresh, IconSend } from '@tabler/icons-react';
import { db } from '../../firebase';
import './IeltsReading.css';

export default function IeltsReading() {
  const [currentTestId, setCurrentTestId] = useState('');
  const [tests, setTests] = useState([]);
  const [testData, setTestData] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'IeltsReading'));
        const availableTests = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        setTests(availableTests);
        setCurrentTestId((current) => current || availableTests[0]?.id || '');
      } catch (error) {
        console.error('Unable to load Reading tests:', error);
      }
    };
    fetchTests();
  }, []);

  useEffect(() => {
    if (!currentTestId) {
      setLoading(false);
      return;
    }

    const fetchTestData = async () => {
      setLoading(true);
      try {
        const docSnap = await getDoc(doc(db, 'IeltsReading', currentTestId));
        if (docSnap.exists()) setTestData(docSnap.data());
        else window.alert('Cannot find test data for this ID!');
      } catch (error) {
        console.error('error khi load prompt:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTestData();
  }, [currentTestId]);

  const handleTestChange = (event) => {
    setCurrentTestId(event.target.value);
    setUserAnswers({});
    setSubmitted(false);
  };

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
      await addDoc(collection(db, 'results'), {
        testId: currentTestId,
        userId: 'user_logged_in',
        answers: userAnswers,
        score: `${score.correct}/${score.total}`,
        submittedAt: serverTimestamp(),
      });
      window.alert(`Result: ${score.correct}/${score.total}`);
    } catch (error) {
      console.error('Error saving result:', error);
    }
  };

  if (loading) return <div className="reading-state"><IconBook2 size={26} /><p>Loading test data...</p></div>;
  if (!testData) return <div className="reading-state"><p>Cannot find test data.</p></div>;

  const answeredCount = Object.keys(userAnswers).length;

  return (
    <div className="reading-page">
      <header className="reading-header">
        <div className="reading-header__title">
          <div className="reading-header__icon"><IconBook2 size={21} /></div>
          <div><span>IELTS ACADEMIC READING</span><h1>{testData.title}</h1></div>
        </div>
        <div className="reading-header__meta">
          <select value={currentTestId} onChange={handleTestChange} aria-label="Select Reading test">
            {tests.map((test) => <option key={test.id} value={test.id}>{test.id}</option>)}
          </select>
          <span><IconClock size={16} /> Practice mode</span>
          <span><IconListCheck size={16} /> {answeredCount}/{testData.questions.length} answered</span>
        </div>
      </header>

      <div className="reading-layout">
        <section className="reading-passage">
          <div className="reading-panel-heading"><div><span className="reading-kicker">READING PASSAGE</span><h2>Read the passage carefully</h2></div><span className="reading-panel-count">{testData.passages.length} Passages</span></div>
          <div className="reading-passage__content">
            {testData.passages.map((passage, index) => (
              <article key={index} className="reading-passage__section">
                <div className="reading-passage__label"><span>{String.fromCharCode(65 + index)}</span><strong>Passage {index + 1}</strong></div>
                <p>{passage}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="reading-answers">
          <div className="reading-panel-heading reading-panel-heading--answers"><div><span className="reading-kicker">ANSWER SHEET</span><h2>Choose your answers</h2></div><span className="reading-panel-count">{testData.questions.length} questions</span></div>
          <div className="reading-questions">
            {testData.questions.map((question) => {
              const isCorrect = userAnswers[question.id]?.trim().toLowerCase() === question.correctAnswer?.trim().toLowerCase();
              return (
                <article className={`reading-question ${submitted ? (isCorrect ? 'is-correct' : 'is-incorrect') : ''}`} key={question.id}>
                  <div className="reading-question__top"><span className="reading-question__number">{String(question.id).padStart(2, '0')}</span><span>{question.type === 'multiple_choice' ? 'Multiple choice' : 'Matching'}</span></div>
                  <h3>{question.type === 'matching_heading' ? 'Choose the heading for this paragraph' : question.questionText}</h3>
                  {question.type === 'multiple_choice' ? (
                    <div className="reading-options">{question.options.map((option, index) => <label key={index} className={userAnswers[question.id] === option ? 'is-selected' : ''}><input type="radio" name={`question-${question.id}`} value={option} checked={userAnswers[question.id] === option} disabled={submitted} onChange={(event) => handleAnswerChange(question.id, event.target.value)} /><span>{String.fromCharCode(65 + index)}</span><strong>{option}</strong></label>)}</div>
                  ) : (
                    <select disabled={submitted} value={userAnswers[question.id] || ''} onChange={(event) => handleAnswerChange(question.id, event.target.value)}><option value="">Select an answer</option>{question.options.map((option, index) => <option key={index} value={option}>{option}</option>)}</select>
                  )}
                  {submitted && <div className="reading-question__result">{isCorrect ? <><IconCheck size={16} /> Correct answer</> : <>✕ Incorrect. Correct answer: <strong>{question.correctAnswer}</strong></>}</div>}
                </article>
              );
            })}
          </div>
          <div className="reading-submit">
            {submitted ? <div className="reading-score"><div><strong>{score.correct}/{score.total}</strong><span>Your score</span></div><button type="button" onClick={() => { setSubmitted(false); setUserAnswers({}); }}><IconRefresh size={16} /> Try again</button></div> : <button type="button" onClick={handleSubmit}><IconSend size={17} /> Submit answers <span>{answeredCount}/{testData.questions.length}</span></button>}
          </div>
        </section>
      </div>
    </div>
  );
}
