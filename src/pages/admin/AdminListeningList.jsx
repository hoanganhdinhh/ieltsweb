import { useEffect, useState } from 'react';
import {
  IconEdit,
  IconHeadphones,
  IconLink,
  IconMicrophone,
  IconPlus,
  IconSearch,
  IconSend,
  IconTrash,
  IconUpload,
  IconX,
} from '@tabler/icons-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../../firebase';
import './AdminListeningList.css';

const createQuestion = (id) => ({
  id,
  type: 'fill_blank',
  questionText: '',
  options: ['', '', '', ''],
  correctAnswer: '',
});

const normalizeQuestion = (question, index) => ({
  id: question.id || index + 1,
  type: question.type || 'fill_blank',
  questionText: question.questionText || '',
  options: Array.from({ length: 4 }, (_, optionIndex) => question.options?.[optionIndex] || ''),
  correctAnswer: question.correctAnswer || '',
});

export default function AdminListeningList() {
  const [testId, setTestId] = useState('');
  const [title, setTitle] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [questions, setQuestions] = useState([createQuestion(1)]);
  const [saving, setSaving] = useState(false);
  const [tests, setTests] = useState([]);
  const [loadingTests, setLoadingTests] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'listening_tests'),
      (snapshot) => {
        setTests(snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        })));
        setLoadingTests(false);
      },
      (error) => {
        console.error('Error loading Listening test list:', error);
        setLoadingTests(false);
        window.alert('Error loading Listening test list.');
      }
    );

    return unsubscribe;
  }, []);

  const handleAudioFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('audio/')) {
      window.alert('Please select a valid audio file.');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      window.alert('Audio file must not exceed 50MB.');
      return;
    }

    setAudioFile(file);
    setAudioUrl('');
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

  const resetForm = () => {
    setTestId('');
    setTitle('');
    setAudioUrl('');
    setAudioFile(null);
    setQuestions([createQuestion(1)]);
    setEditingId(null);
  };

  const handleEditTest = (test) => {
    setEditingId(test.id);
    setTestId(test.id);
    setTitle(test.title || '');
    setAudioUrl(test.audioUrl || '');
    setAudioFile(null);
    setQuestions(
      test.questions?.length
        ? test.questions.map(normalizeQuestion)
        : [createQuestion(1)]
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteTest = async (id, testTitle) => {
    if (!window.confirm(`Do you want to delete the test "${testTitle || id}" (${id})?`)) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'listening_tests', id));
      if (editingId === id) resetForm();
      window.alert('Test deleted successfully.');
    } catch (error) {
      console.error('Error when deleting test:', error);
      window.alert('Cannot delete test. Please try again.');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleanId = testId.trim();

    if (!cleanId || !title.trim() || (!audioUrl.trim() && !audioFile)) {
      window.alert('Please fill in all required fields.');
      return;
    }

    setSaving(true);
    try {
      let savedAudioUrl = audioUrl.trim();
      if (audioFile) {
        const fileExtension = audioFile.name.split('.').pop() || 'mp3';
        const audioRef = ref(
          storage,
          `listening_audio/${cleanId}-${Date.now()}.${fileExtension}`
        );
        await uploadBytes(audioRef, audioFile, { contentType: audioFile.type });
        savedAudioUrl = await getDownloadURL(audioRef);
      }

      const formattedQuestions = questions.map((question) => ({
        id: question.id,
        type: question.type,
        questionText: question.questionText.trim(),
        correctAnswer: question.correctAnswer.trim(),
        ...(question.type === 'multiple_choice'
          ? { options: question.options.map((option) => option.trim()) }
          : {}),
      }));

      await setDoc(
        doc(db, 'listening_tests', cleanId),
        {
          title: title.trim(),
          audioUrl: savedAudioUrl,
          questions: formattedQuestions,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      window.alert(
        editingId
          ? 'Test updated successfully!'
          : 'New IELTS Listening test saved to Firebase!'
      );
      resetForm();
    } catch (error) {
      console.error('Error when saving Listening data:', error);
      window.alert('An error occurred while saving the data. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const normalizedSearch = searchTerm.toLowerCase();
  const filteredTests = tests.filter(
    (item) =>
      item.id.toLowerCase().includes(normalizedSearch) ||
      (item.title || '').toLowerCase().includes(normalizedSearch)
  );

  return (
    <div className="admin-listening">
      <header className="admin-listening__intro">
        <div>
          <span className="admin-listening__eyebrow">
            <IconHeadphones size={15} /> Content Studio
          </span>
          <h2>Manage Listening Tests</h2>
          <p>
            Create, edit, preview and manage the entire IELTS Listening test library on the system.
          </p>
        </div>
        <div className="admin-listening__summary">
          <div>
            <strong>{tests.length}</strong>
            <span>Total Tests</span>
          </div>
          <div>
            <strong>{questions.length}</strong>
            <span>Questions in Progress</span>
          </div>
        </div>
      </header>

      <form onSubmit={handleSubmit}>
        <section className="admin-listening__card">
          <div className="admin-listening__section-heading">
            <div className="admin-listening__section-icon">
              <IconMicrophone size={19} />
            </div>
            <div>
              <span className="admin-listening__step">
                {editingId ? `Editing: ${editingId}` : '01 / SETUP'}
              </span>
              <h3>Setup Listening Test</h3>
              <p>Enter the test ID, title, and upload an audio file.</p>
            </div>
            {editingId && (
              <button
                type="button"
                className="admin-listening__cancel-button"
                onClick={resetForm}
              >
                <IconX size={16} /> Cancel
              </button>
            )}
          </div>

          <div className="admin-listening__fields">
            <label>
              Test ID <span>Document ID</span>
              <input
                value={testId}
                onChange={(event) => setTestId(event.target.value)}
                placeholder="cambridge-18-listening-1"
                disabled={Boolean(editingId)}
                required
              />
            </label>
            <label>
              Test Title
                <span>Enter a title for the test</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="A conversation about travel plans"
                required
              />
            </label>
            <label className="admin-listening__audio-field">
              Link Audio <span>Or upload a file below</span>
              <div className="admin-listening__input-icon">
                <IconLink size={16} />
                <input
                  type="url"
                  value={audioUrl}
                  onChange={(event) => {
                    setAudioUrl(event.target.value);
                    if (event.target.value) setAudioFile(null);
                  }}
                  placeholder="https://example.com/audio.mp3"
                />
              </div>
            </label>
          </div>

          <div className="admin-listening__upload">
            <label
              className="admin-listening__upload-label"
              htmlFor="listening-audio-file"
            >
              <IconUpload size={18} />
              <span>
                <strong>{audioFile ? audioFile.name : 'Upload Audio File'}</strong>
                <small>
                  {audioFile
                    ? `${(audioFile.size / (1024 * 1024)).toFixed(2)} MB · Ready to upload`
                    : 'Audio file · Maximum 50MB'}
                </small>
              </span>
              <em>Choose File</em>
            </label>
            <input
              id="listening-audio-file"
              type="file"
              accept="audio/*"
              onChange={handleAudioFileChange}
            />
          </div>

          <div className="admin-listening__audio-preview">
            <IconHeadphones size={17} />
            <span>Audio source:</span>
            <strong>
              {audioFile ? `${audioFile.name} · Waiting for upload` : audioUrl || 'No audio selected'}
            </strong>
          </div>
          {audioUrl && !audioFile && (
            <audio
              className="admin-listening__audio-player"
              controls
              src={audioUrl}
            >
              Your browser does not support the audio element.
            </audio>
          )}
        </section>

        <section className="admin-listening__card">
          <div className="admin-listening__section-heading">
            <div className="admin-listening__section-icon admin-listening__section-icon--green">
              <IconSend size={18} />
            </div>
            <div>
              <span className="admin-listening__step">02 / QUESTION</span>
              <h3>Questions &amp; Answers</h3>
              <p>Add fill-in-the-blank or multiple-choice questions for this listening exercise.</p>
            </div>
            <button
              type="button"
              className="admin-listening__secondary-button"
              onClick={handleAddQuestion}
            >
              <IconPlus size={16} /> Add Question
            </button>
          </div>

          <div className="admin-listening__questions">
            {questions.map((question, questionIndex) => (
              <article className="admin-listening__question" key={question.id}>
                <div className="admin-listening__question-heading">
                  <span className="admin-listening__question-number">
                    {String(question.id).padStart(2, '0')}
                  </span>
                  <div>
                    <strong>Question {question.id}</strong>
                    <small>Configure the question content and correct answer</small>
                  </div>
                  <button
                    type="button"
                    className="admin-listening__delete-q-btn"
                    onClick={() => handleRemoveQuestion(questionIndex)}
                    disabled={questions.length === 1}
                    aria-label={`Delete question ${question.id}`}
                  >
                    <IconTrash size={16} />
                  </button>
                </div>

                <div className="admin-listening__question-fields">
                  <label>
                    Question Type
                    <span>Select the type of question</span>
                    <select
                      value={question.type}
                      onChange={(event) =>
                        handleQuestionChange(questionIndex, 'type', event.target.value)
                      }
                    >
                      <option value="fill_blank">Fill in the blank</option>
                      <option value="multiple_choice">Multiple choice</option>
                    </select>
                  </label>
                  <label>
                    Correct Answer
                    <span>Enter the correct answer exactly (e.g., 250 or A)</span>
                    <input
                      value={question.correctAnswer}
                      placeholder="Enter the correct answer"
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

                <label>
                    Question Content
                  <input
                    value={question.questionText}
                    onChange={(event) =>
                      handleQuestionChange(questionIndex, 'questionText', event.target.value)
                    }
                    placeholder="The total cost of the trip is ........ pounds."
                  />
                </label>

                {question.type === 'multiple_choice' && (
                  <div className="admin-listening__options-grid">
                    {['A', 'B', 'C', 'D'].map((letter, optionIndex) => (
                      <label key={letter}>
                        Option {letter}
                        <input
                          value={question.options[optionIndex]}
                          onChange={(event) =>
                            handleOptionChange(
                              questionIndex,
                              optionIndex,
                              event.target.value
                            )
                          }
                        />
                      </label>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <div className="admin-listening__actions">
          <span>
            <IconHeadphones size={15} /> Data will be synchronized directly with Firebase
            Firestore
          </span>
          <button className="admin-listening__save" type="submit" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Test'
                : 'Save Listening Test'}
          </button>
        </div>
      </form>

      <section className="admin-listening__card">
        <div className="admin-listening__section-heading">
          <div className="admin-listening__section-icon">
            <IconHeadphones size={19} />
          </div>
          <div>
            <span className="admin-listening__step">03 / LISTENING TESTS</span>
            <h3>Listening Tests List ({tests.length})</h3>
            <p>Search, listen to samples, edit, or delete existing tests.</p>
          </div>
          <div className="admin-listening__search">
            <IconSearch size={17} />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by ID or title..."
            />
          </div>
        </div>

        {loadingTests ? (
          <div className="admin-listening__empty">Loading...</div>
        ) : filteredTests.length === 0 ? (
          <div className="admin-listening__empty">
            No matching tests found. Please create the first test!
          </div>
        ) : (
          <div className="admin-listening__table-wrapper">
            <table className="admin-listening__table">
              <thead>
                <tr>
                  <th>Test ID</th>
                  <th>Title</th>
                  <th>Number of Questions</th>
                  <th>Audio</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTests.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="admin-listening__badge">{item.id}</span>
                    </td>
                    <td>{item.title || 'No title available'}</td>
                    <td>{item.questions?.length || 0} questions</td>
                    <td>
                      {item.audioUrl ? (
                        <audio
                          className="admin-listening__mini-audio"
                          controls
                          src={item.audioUrl}
                        >
                          Your browser does not support the audio element.
                        </audio>
                      ) : (
                        'No audio available'
                      )}
                    </td>
                    <td>
                      <div className="admin-listening__row-actions">
                        <button
                          type="button"
                          className="admin-listening__btn-edit"
                          onClick={() => handleEditTest(item)}
                        >
                          <IconEdit size={15} /> Edit
                        </button>
                        <button
                          type="button"
                          className="admin-listening__btn-delete"
                          onClick={() => handleDeleteTest(item.id, item.title)}
                          aria-label={`Delete test ${item.title || item.id}`}
                        >
                          <IconTrash size={15} /> Delete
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
