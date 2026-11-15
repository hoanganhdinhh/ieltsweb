import { useState } from 'react';
import { IconBook2, IconCheck, IconFileText, IconPlus, IconTrash, IconUpload } from '@tabler/icons-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import './AdminReading.css';

const createQuestion = (id) => ({
  id,
  type: 'multiple_choice',
  questionText: '',
  options: ['', '', '', ''],
  correctAnswer: '',
});

const initialQuestions = [createQuestion(1)];

export default function AdminReading() {
  const [testId, setTestId] = useState('');
  const [title, setTitle] = useState('');
  const [passages, setPassages] = useState(['']);
  const [questions, setQuestions] = useState(initialQuestions);
  const [saving, setSaving] = useState(false);

  const handlePassageChange = (index, value) => {
    setPassages((current) => current.map((passage, passageIndex) => (
      passageIndex === index ? value : passage
    )));
  };

  const handleAddPassage = () => setPassages((current) => [...current, '']);

  const handleRemovePassage = (index) => {
    setPassages((current) => current.length === 1 ? current : current.filter((_, passageIndex) => passageIndex !== index));
  };

  const handleQuestionChange = (index, field, value) => {
    setQuestions((current) => current.map((question, questionIndex) => (
      questionIndex === index ? { ...question, [field]: value } : question
    )));
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    setQuestions((current) => current.map((question, currentQuestionIndex) => (
      currentQuestionIndex === questionIndex
        ? { ...question, options: question.options.map((option, currentOptionIndex) => currentOptionIndex === optionIndex ? value : option) }
        : question
    )));
  };

  const handleAddQuestion = () => {
    setQuestions((current) => [...current, createQuestion(current.length + 1)]);
  };

  const handleRemoveQuestion = (index) => {
    setQuestions((current) => current.length === 1 ? current : current.filter((_, questionIndex) => questionIndex !== index).map((question, questionIndex) => ({ ...question, id: questionIndex + 1 })));
  };

  const handleSubmitTest = async (event) => {
    event.preventDefault();
    if (!testId.trim() || !title.trim()) {
      window.alert('Please enter test ID and title.');
      return;
    }

    setSaving(true);
    try {
      await setDoc(doc(db, 'IeltsReading', testId.trim()), {
        title: title.trim(),
        passages: passages.filter((passage) => passage.trim() !== ''),
        questions,
      });
      window.alert('Test saved successfully!');
      setTestId('');
      setTitle('');
      setPassages(['']);
      setQuestions(initialQuestions);
    } catch (error) {
      console.error('Error when saving test:', error);
      window.alert('An error occurred while saving the test. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-reading">
      <header className="admin-reading__intro">
        <div>
          <span className="admin-reading__eyebrow"><IconBook2 size={15} /> Content studio</span>
          <h2>Reading test builder</h2>
          <p>Create and manage IELTS Reading tests in a clear, organized space for easy tracking.</p>
        </div>
        <div className="admin-reading__summary">
          <div><strong>{passages.length}</strong><span>Passages</span></div>
          <div><strong>{questions.length}</strong><span>Questions</span></div>
        </div>
      </header>

      <form onSubmit={handleSubmitTest}>
        <section className="admin-reading__card admin-reading__details">
          <div className="admin-reading__section-heading">
            <div className="admin-reading__section-icon"><IconFileText size={19} /></div>
            <div><span className="admin-reading__step">01 / SETUP</span><h3>Information</h3><p>Enter the code and title for the Reading test.</p></div>
          </div>
          <div className="admin-reading__fields">
            <label>Reading Code <span>Document ID</span><input value={testId} onChange={(event) => setTestId(event.target.value)} placeholder="cambridge-18-test-1" required /></label>
            <label>Title <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="The evolution of space technology" required /></label>
          </div>
        </section>

        <section className="admin-reading__card">
          <div className="admin-reading__section-heading">
            <div className="admin-reading__section-icon admin-reading__section-icon--violet"><IconBook2 size={19} /></div>
            <div><span className="admin-reading__step">02 / PASSAGES</span><h3>Passages</h3><p>Add and manage the passages for the Reading test.</p></div>
            <button type="button" className="admin-reading__secondary-button" onClick={handleAddPassage}><IconPlus size={16} /> add doan</button>
          </div>
          <div className="admin-reading__passages">
            {passages.map((passage, index) => (
              <div className="admin-reading__passage" key={index}>
                <div className="admin-reading__passage-heading"><span>PASSAGE {String(index + 1).padStart(2, '0')}</span><button type="button" onClick={() => handleRemovePassage(index)} disabled={passages.length === 1} aria-label={`delete passage ${index + 1}`}><IconTrash size={15} /></button></div>
                <textarea rows="5" placeholder={`Enter passage ${index + 1}...`} value={passage} onChange={(event) => handlePassageChange(index, event.target.value)} />
              </div>
            ))}
          </div>
        </section>

        <section className="admin-reading__card">
          <div className="admin-reading__section-heading">
            <div className="admin-reading__section-icon admin-reading__section-icon--green"><IconCheck size={19} /></div>
            <div><span className="admin-reading__step">03 / QUESTIONS</span><h3>Questions and Answers</h3><p>Create and manage questions and answers for the reading test.</p></div>
            <button type="button" className="admin-reading__secondary-button" onClick={handleAddQuestion}><IconPlus size={16} /> add question</button>
          </div>
          <div className="admin-reading__questions">
            {questions.map((question, questionIndex) => (
              <article className="admin-reading__question" key={question.id}>
                <div className="admin-reading__question-heading"><span className="admin-reading__question-number">{String(question.id).padStart(2, '0')}</span><div><strong>question {question.id}</strong><small>Question configuration</small></div><button type="button" onClick={() => handleRemoveQuestion(questionIndex)} disabled={questions.length === 1} aria-label={`delete question ${question.id}`}><IconTrash size={16} /></button></div>
                <div className="admin-reading__question-fields">
                  <label>Question Type<select value={question.type} onChange={(event) => handleQuestionChange(questionIndex, 'type', event.target.value)}><option value="multiple_choice">Multiple Choice</option><option value="matching_heading">Matching Headings</option><option value="matching_ending">Matching Endings</option></select></label>
                  <label>Correct Answer<input value={question.correctAnswer} onChange={(event) => handleQuestionChange(questionIndex, 'correctAnswer', event.target.value)} placeholder="e.g., A or I" required /></label>
                </div>
                <label className="admin-reading__question-text">Content question {question.id}<input value={question.questionText} onChange={(event) => handleQuestionChange(questionIndex, 'questionText', event.target.value)} placeholder="Enter the question content..." /></label>
                <div className="admin-reading__options"><span>Options</span><div>{question.options.map((option, optionIndex) => <input key={optionIndex} value={option} onChange={(event) => handleOptionChange(questionIndex, optionIndex, event.target.value)} placeholder={`Option ${String.fromCharCode(65 + optionIndex)}`} />)}</div></div>
              </article>
            ))}
          </div>
        </section>

        <div className="admin-reading__actions"><span><IconUpload size={15} /> Data will be saved to Firestore</span><button className="admin-reading__save" type="submit" disabled={saving}>{saving ? 'currently save...' : 'save de thi'}</button></div>
      </form>
    </div>
  );
}
