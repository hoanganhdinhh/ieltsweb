import { useCallback, useEffect, useMemo, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { IconEdit, IconPlus, IconRefresh, IconSearch, IconTrash, IconX } from '@tabler/icons-react';
import { db } from '../../firebase';
import { game_DATA } from '../../data/gamedetail';
import './AdminGameQuestions.css';

const emptyQuestion = {
  title: '',
  prompt: '',
  answer: '',
  options: [],
  explanation: '',
};

const GAME_COLLECTIONS = {
  1: 'PickerGame',
  2: 'SentenceScrambleGame',
  3: 'GrammarSniperGame',
  4: 'VocabGamequestions',
  5: 'LinkerChainGame',
  6: 'BrainstormBlinkGame',
  7: 'PunctuationMazeGame',
  8: 'ParagraphPuzzleGame',
  9: 'ParaphraseSprintGame',
  10: 'CollocationTetrisGame',
};

const formatQuestion = (question) => JSON.stringify({
  ...question,
  documentId: undefined,
  createdAt: undefined,
  updatedAt: undefined,
}, null, 2);

export default function AdminGameQuestions() {
  const [selectedGameId, setSelectedGameId] = useState(String(game_DATA[0]?.id || 1));
  const [questions, setQuestions] = useState([]);
  const [search, setSearch] = useState('');
  const [editorValue, setEditorValue] = useState(formatQuestion(emptyQuestion));
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const selectedGame = game_DATA.find((game) => String(game.id) === selectedGameId);
  const collectionName = GAME_COLLECTIONS[selectedGameId];

  const fetchQuestions = useCallback(async () => {
    const snapshot = await getDocs(collection(db, collectionName));
    return snapshot.docs.map((item) => ({ ...item.data(), documentId: item.id }));
  }, [collectionName]);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setQuestions(await fetchQuestions());
    } catch (loadError) {
      console.error('Error loading questions:', loadError);
      setError('Error loading questions.');
    } finally {
      setLoading(false);
    }
  }, [fetchQuestions]);

  useEffect(() => {
    let isCurrent = true;
    fetchQuestions()
      .then((loadedQuestions) => {
        if (isCurrent) setQuestions(loadedQuestions);
      })
      .catch((loadError) => {
        console.error('Error loading questions:', loadError);
        if (isCurrent) setError('Error loading questions.');
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [fetchQuestions]);

  const visibleQuestions = useMemo(() => {
    const queryText = search.trim().toLowerCase();
    if (!queryText) return questions;
    return questions.filter((question) =>
      `${question.title || ''} ${question.prompt || ''} ${question.answer || ''}`.toLowerCase().includes(queryText)
    );
  }, [questions, search]);

  const startCreate = () => {
    setEditingId(null);
    setEditorValue(formatQuestion(emptyQuestion));
    setError('');
    setNotice('');
  };

  const startEdit = (question) => {
    setEditingId(question.documentId);
    setEditorValue(formatQuestion(question));
    setError('');
    setNotice('');
  };

  const handleGameChange = (event) => {
    setSelectedGameId(event.target.value);
    setLoading(true);
    setQuestions([]);
    setEditingId(null);
    setEditorValue(formatQuestion(emptyQuestion));
    setError('');
    setNotice('');
  };

  const refreshQuestions = () => {
    setNotice('');
    loadQuestions();
  };

  const saveQuestion = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    let questionData;
    try {
      questionData = JSON.parse(editorValue);
    } catch {
      setError('Data JSON not valid. please check brackets and commas.');
      return;
    }

    const hasContent = questionData && typeof questionData === 'object' && !Array.isArray(questionData) &&
      Object.values(questionData).some((value) =>
        (typeof value === 'string' && value.trim()) ||
        (Array.isArray(value) && value.length > 0) ||
        (value !== null && typeof value === 'object') ||
        typeof value === 'boolean' ||
        typeof value === 'number'
      );
    if (!hasContent) {
      setError('Please enter a JSON object with data for this game.');
      return;
    }

    setSaving(true);
    try {
      await setDoc(doc(db, 'gameQuestionSettings', collectionName), {
        managed: true,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      const payload = {
        ...questionData,
        updatedAt: serverTimestamp(),
      };
      if (editingId) {
        await updateDoc(doc(db, collectionName, editingId), payload);
        setNotice('Updated question.');
      } else {
        await addDoc(collection(db, collectionName), { ...payload, createdAt: serverTimestamp() });
        setNotice('Added new question.');
      }
      setEditingId(null);
      setEditorValue(formatQuestion(emptyQuestion));
      await loadQuestions();
    } catch (saveError) {
      console.error('Error saving question:', saveError);
      setError('Error saving question. Please check the console for more details.');
    } finally {
      setSaving(false);
    }
  };

  const removeQuestion = async (questionId) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    setError('');
    try {
      await setDoc(doc(db, 'gameQuestionSettings', collectionName), {
        managed: true,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      await deleteDoc(doc(db, collectionName, questionId));
      setQuestions((current) => current.filter((question) => question.documentId !== questionId));
      if (editingId === questionId) startCreate();
      setNotice('Deleted question.');
    } catch (deleteError) {
      console.error('Error deleting question:', deleteError);
      setError('Error deleting question. Please check the console for more details.');
    }
  };

  return (
    <div className="admin-questions">
      <div className="admin-questions__intro">
        <div>
          <h2>Game Questions</h2>
          <p>Add, edit, or delete data for each game's questions.</p>
        </div>
        <button className="admin-users__refresh" type="button" onClick={refreshQuestions} disabled={loading}>
          <IconRefresh size={16} /> Refresh
        </button>
      </div>

      <div className="admin-questions__gamebar">
        <label>
          <span>Select game</span>
          <select value={selectedGameId} onChange={handleGameChange}>
            {game_DATA.map((game) => <option value={game.id} key={game.id}>{game.id}. {game.title}</option>)}
          </select>
        </label>
        <div className="admin-questions__game-info"><strong>{selectedGame?.icon} {selectedGame?.title}</strong><span>{questions.length} questions in {collectionName}</span></div>
      </div>

      <div className="admin-questions__layout">
        <section className="admin-questions__panel">
          <div className="admin-questions__panel-heading">
            <div><h3>List Questions</h3><p>Select a question to edit</p></div>
            <button type="button" className="admin-primary-button" onClick={startCreate}><IconPlus size={16} /> Add Question</button>
          </div>
          <label className="admin-questions__search"><IconSearch size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tim question question..." /></label>
          {error && <p className="admin-users__error">{error}</p>}
          {notice && <p className="admin-questions__notice">{notice}</p>}
          {loading ? <p className="admin-users__state">Loading questions...</p> : visibleQuestions.length === 0 ? <p className="admin-users__state">No questions available for this game.</p> : (
            <div className="admin-questions__list">
              {visibleQuestions.map((question, index) => (
                <article className={`admin-question-row ${editingId === question.documentId ? 'is-selected' : ''}`} key={question.documentId}>
                  <div><span className="admin-question-row__number">{index + 1}</span><div><strong>{question.title || question.prompt || question.statement || question.question || question.topic || question.noun || question.text || question.type || 'Game data'}</strong><small>{typeof question.answer === 'string' ? `Answer: ${question.answer}` : `Document: ${question.documentId}`}</small></div></div>
                  <div className="admin-question-row__actions"><button type="button" title="edit" onClick={() => startEdit(question)}><IconEdit size={16} /></button><button type="button" title="delete" onClick={() => removeQuestion(question.documentId)}><IconTrash size={16} /></button></div>
                </article>
              ))}
            </div>
          )}
        </section>

        <form className="admin-questions__panel admin-questions__editor" onSubmit={saveQuestion}>
          <div className="admin-questions__panel-heading"><div><h3>{editingId ? 'Edit Question' : 'Add Question'}</h3><p>Fill in the question data in JSON format.</p></div>{editingId && <button type="button" className="admin-questions__close" onClick={startCreate}><IconX size={18} /></button>}</div>
          <label className="admin-questions__json-label">Question data <span>JSON</span></label>
          <textarea value={editorValue} onChange={(event) => setEditorValue(event.target.value)} spellCheck="false" />
          <div className="admin-questions__hint">Enter valid JSON using the data structure expected by the selected game. The editor supports game-specific fields such as arrays, options, and correct answers.</div>
          <button className="admin-primary-button admin-questions__save" type="submit" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Question'}</button>
        </form>
      </div>
    </div>
  );
}
