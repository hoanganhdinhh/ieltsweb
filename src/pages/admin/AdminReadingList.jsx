import { useEffect, useState } from 'react';
import {
  IconArrowLeft,
  IconBook2,
  IconCheck,
  IconEdit,
  IconFileText,
  IconPlus,
  IconSearch,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react';
import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import './AdminReading.css';
import './AdminReadingList.css';

const createQuestion = (id) => ({
  id,
  type: 'multiple_choice',
  questionText: '',
  options: ['', '', '', ''],
  correctAnswer: '',
});

const normalizeQuestion = (question, index) => ({
  id: question.id || index + 1,
  type: question.type || 'multiple_choice',
  questionText: question.questionText || '',
  options: Array.from({ length: 4 }, (_, optionIndex) => question.options?.[optionIndex] || ''),
  correctAnswer: question.correctAnswer || '',
});

export default function AdminReadingList() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [isEditing, setIsEditing] = useState(false);
  const [testId, setTestId] = useState('');
  const [title, setTitle] = useState('');
  const [passages, setPassages] = useState(['']);
  const [questions, setQuestions] = useState([createQuestion(1)]);
  const [saving, setSaving] = useState(false);

  const fetchReadings = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'IeltsReading'));
      setReadings(
        querySnapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }))
      );
    } catch (error) {
      console.error('Error fetching readings:', error);
      window.alert('Error fetching readings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadReadings = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'IeltsReading'));
        if (active) {
          setReadings(
            querySnapshot.docs.map((document) => ({
              id: document.id,
              ...document.data(),
            }))
          );
        }
      } catch (error) {
        if (active) {
          console.error('Error fetching readings:', error);
          window.alert('Error fetching readings.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadReadings();
    return () => {
      active = false;
    };
  }, []);

  const resetForm = () => {
    setTestId('');
    setTitle('');
    setPassages(['']);
    setQuestions([createQuestion(1)]);
    setIsEditing(false);
  };

  const handleCreateNew = () => {
    resetForm();
    setViewMode('form');
  };

  const handleEditReading = (reading) => {
    setIsEditing(true);
    setTestId(reading.id);
    setTitle(reading.title || '');
    setPassages(reading.passages?.length ? reading.passages : ['']);
    setQuestions(
      reading.questions?.length
        ? reading.questions.map(normalizeQuestion)
        : [createQuestion(1)]
    );
    setViewMode('form');
  };

  const handleDeleteReading = async (id, readingTitle) => {
    if (!window.confirm(`Do you want to delete "${readingTitle || id}" (${id})?`)) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'IeltsReading', id));
      setReadings((current) => current.filter((item) => item.id !== id));
      window.alert('Successfully deleted the reading!');
    } catch (error) {
      console.error('Error deleting reading:', error);
      window.alert('An error occurred while deleting the reading.');
    }
  };

  const handlePassageChange = (index, value) => {
    setPassages((current) =>
      current.map((passage, passageIndex) =>
        passageIndex === index ? value : passage
      )
    );
  };

  const handleAddPassage = () => {
    setPassages((current) => [...current, '']);
  };

  const handleRemovePassage = (index) => {
    setPassages((current) =>
      current.length === 1
        ? current
        : current.filter((_, passageIndex) => passageIndex !== index)
    );
  };

  const handleQuestionChange = (index, field, value) => {
    setQuestions((current) =>
      current.map((question, questionIndex) =>
        questionIndex === index ? { ...question, [field]: value } : question
      )
    );
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    setQuestions((current) =>
      current.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              options: question.options.map((option, currentOptionIndex) =>
                currentOptionIndex === optionIndex ? value : option
              ),
            }
          : question
      )
    );
  };

  const handleAddQuestion = () => {
    setQuestions((current) => [...current, createQuestion(current.length + 1)]);
  };

  const handleRemoveQuestion = (index) => {
    setQuestions((current) =>
      current.length === 1
        ? current
        : current
            .filter((_, questionIndex) => questionIndex !== index)
            .map((question, questionIndex) => ({
              ...question,
              id: questionIndex + 1,
            }))
    );
  };

  const handleSubmitTest = async (event) => {
    event.preventDefault();
    const cleanId = testId.trim();
    if (!cleanId || !title.trim()) {
      window.alert('Please enter a Reading Code and title.');
      return;
    }

    setSaving(true);
    try {
      await setDoc(doc(db, 'IeltsReading', cleanId), {
        title: title.trim(),
        passages: passages.map((passage) => passage.trim()).filter(Boolean),
        questions: questions.map((question) => ({
          id: question.id,
          type: question.type,
          questionText: question.questionText.trim(),
          correctAnswer: question.correctAnswer.trim(),
          options: question.options.map((option) => option.trim()),
        })),
      });
      window.alert(
        isEditing ? 'Successfully updated the reading!' : 'Successfully created a new reading!'
      );
      await fetchReadings();
      resetForm();
      setViewMode('list');
    } catch (error) {
      console.error('Error saving reading:', error);
      window.alert('An error occurred while saving. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const normalizedSearch = searchTerm.toLowerCase();
  const filteredReadings = readings.filter(
    (item) =>
      item.id.toLowerCase().includes(normalizedSearch) ||
      (item.title || '').toLowerCase().includes(normalizedSearch)
  );

  if (viewMode === 'list') {
    return (
      <div className="admin-reading">
        <header className="admin-reading__intro">
          <div>
            <span className="admin-reading__eyebrow">
              <IconBook2 size={15} /> Content management
            </span>
            <h2>IELTS Reading Library</h2>
            <p>Manage and organize your IELTS Reading tests.</p>
          </div>
          <div className="admin-reading__summary">
            <div>
              <strong>{readings.length}</strong>
              <span>Total Tests</span>
            </div>
            <button
              type="button"
              className="admin-reading__primary-button"
              onClick={handleCreateNew}
            >
              <IconPlus size={18} /> Create Test
            </button>
          </div>
        </header>

        <section className="admin-reading__card">
          <div className="admin-reading__toolbar">
            <div className="admin-reading__search">
              <IconSearch size={18} />
              <input
                type="search"
                placeholder="Search by Reading Code or title..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="admin-reading__empty">Loading...</div>
          ) : filteredReadings.length === 0 ? (
            <div className="admin-reading__empty">
              No matching Reading found.
            </div>
          ) : (
            <div className="admin-reading__table-wrapper">
              <table className="admin-reading__table">
                <thead>
                  <tr>
                    <th>Reading Code</th>
                    <th>Title</th>
                    <th>Passages</th>
                    <th>Questions</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReadings.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <span className="admin-reading__badge">{item.id}</span>
                      </td>
                      <td><strong>{item.title || 'No title'}</strong></td>
                      <td>{item.passages?.length || 0} passages</td>
                      <td>{item.questions?.length || 0} questions</td>
                      <td>
                        <div className="admin-reading__actions">
                          <button
                            type="button"
                            className="admin-reading__icon-btn admin-reading__icon-btn--edit"
                            onClick={() => handleEditReading(item)}
                            title="Chỉnh sửa"
                          >
                            <IconEdit size={16} /> Edit
                          </button>
                          <button
                            type="button"
                            className="admin-reading__icon-btn admin-reading__icon-btn--delete"
                            onClick={() => handleDeleteReading(item.id, item.title)}
                            title="Xóa"
                            aria-label={`Delete ${item.title || item.id}`}
                          >
                            <IconTrash size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="admin-reading">
      <header className="admin-reading__intro">
        <div>
          <button
            type="button"
            className="admin-reading__back-btn"
            onClick={() => setViewMode('list')}
          >
            <IconArrowLeft size={16} /> Back to list
          </button>
          <h2>{isEditing ? `Edit: ${title}` : 'Reading test builder'}</h2>
          <p>
            {isEditing
              ? 'Update the content of the reading and its questions.'
              : 'Create a new IELTS Reading test in the system.'}
          </p>
        </div>
        <div className="admin-reading__summary">
          <div>
            <strong>{passages.length}</strong>
            <span>Passages</span>
          </div>
          <div>
            <strong>{questions.length}</strong>
            <span>Questions</span>
          </div>
        </div>
      </header>

      <form onSubmit={handleSubmitTest}>
        <section className="admin-reading__card admin-reading__details">
          <div className="admin-reading__section-heading">
            <div className="admin-reading__section-icon">
              <IconFileText size={19} />
            </div>
            <div>
              <span className="admin-reading__step">01 / SETUP</span>
              <h3>Information</h3>
              <p>Code (can't be changed when editing).</p>
            </div>
          </div>
          <div className="admin-reading__fields">
            <label>
              Reading Code <span>Document ID</span>
              <input
                value={testId}
                onChange={(event) => setTestId(event.target.value)}
                placeholder="cambridge-18-test-1"
                disabled={isEditing}
                required
              />
            </label>
            <label>
              Title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="The evolution of space technology"
                required
              />
            </label>
          </div>
        </section>

        <section className="admin-reading__card">
          <div className="admin-reading__section-heading">
            <div className="admin-reading__section-icon admin-reading__section-icon--violet">
              <IconBook2 size={19} />
            </div>
            <div>
              <span className="admin-reading__step">02 / PASSAGES</span>
              <h3>Passages</h3>
              <p>Add or edit the reading passages.</p>
            </div>
            <button
              type="button"
              className="admin-reading__secondary-button"
              onClick={handleAddPassage}
            >
              <IconPlus size={16} /> Add passage
            </button>
          </div>
          <div className="admin-reading__passages">
            {passages.map((passage, index) => (
              <div className="admin-reading__passage" key={index}>
                <div className="admin-reading__passage-heading">
                  <span>PASSAGE {String(index + 1).padStart(2, '0')}</span>
                  <button
                    type="button"
                    onClick={() => handleRemovePassage(index)}
                    disabled={passages.length === 1}
                    aria-label={`Delete passage ${index + 1}`}
                  >
                    <IconTrash size={15} />
                  </button>
                </div>
                <textarea
                  rows="5"
                  placeholder={`Enter passage ${index + 1}...`}
                  value={passage}
                  onChange={(event) => handlePassageChange(index, event.target.value)}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="admin-reading__card">
          <div className="admin-reading__section-heading">
            <div className="admin-reading__section-icon admin-reading__section-icon--green">
              <IconCheck size={19} />
            </div>
            <div>
              <span className="admin-reading__step">03 / QUESTIONS</span>
              <h3>Questions and Answers</h3>
              <p>Configure questions and correct answers.</p>
            </div>
            <button
              type="button"
              className="admin-reading__secondary-button"
              onClick={handleAddQuestion}
            >
              <IconPlus size={16} /> Add question
            </button>
          </div>

          <div className="admin-reading__questions">
            {questions.map((question, questionIndex) => (
              <article className="admin-reading__question" key={question.id}>
                <div className="admin-reading__question-heading">
                  <span className="admin-reading__question-number">
                    {String(question.id).padStart(2, '0')}
                  </span>
                  <div>
                    <strong>Question {question.id}</strong>
                    <small>Question configuration</small>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveQuestion(questionIndex)}
                    disabled={questions.length === 1}
                    aria-label={`Delete question ${question.id}`}
                  >
                    <IconTrash size={16} />
                  </button>
                </div>
                <div className="admin-reading__question-fields">
                  <label>
                    Question Type
                    <select
                      value={question.type}
                      onChange={(event) =>
                        handleQuestionChange(questionIndex, 'type', event.target.value)
                      }
                    >
                      <option value="multiple_choice">Multiple Choice</option>
                      <option value="matching_heading">Matching Headings</option>
                      <option value="matching_ending">Matching Endings</option>
                    </select>
                  </label>
                  <label>
                    Correct Answer
                    <input
                      value={question.correctAnswer}
                      onChange={(event) =>
                        handleQuestionChange(
                          questionIndex,
                          'correctAnswer',
                          event.target.value
                        )
                      }
                      required
                    />
                  </label>
                </div>
                <label className="admin-reading__question-text">
                  Content question {question.id}
                  <input
                    value={question.questionText}
                    onChange={(event) =>
                      handleQuestionChange(questionIndex, 'questionText', event.target.value)
                    }
                    placeholder="Enter the question content..."
                  />
                </label>
                <div className="admin-reading__options">
                  <span>Options</span>
                  <div>
                    {question.options.map((option, optionIndex) => (
                      <input
                        key={optionIndex}
                        value={option}
                        onChange={(event) =>
                          handleOptionChange(
                            questionIndex,
                            optionIndex,
                            event.target.value
                          )
                        }
                        placeholder={`Option ${String.fromCharCode(65 + optionIndex)}`}
                        aria-label={`Question ${question.id}, option ${String.fromCharCode(65 + optionIndex)}`}
                      />
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="admin-reading__footer-actions">
          <button
            type="button"
            className="admin-reading__secondary-button"
            onClick={() => setViewMode('list')}
          >
            Cancel
          </button>
          <div className="admin-reading__actions">
            <span><IconUpload size={15} /> Data will be saved to Firestore</span>
            <button className="admin-reading__save" type="submit" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Update test' : 'Save test'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
