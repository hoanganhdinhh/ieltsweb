import { useEffect, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, updateDoc } from 'firebase/firestore';
import { IconEdit, IconPlus, IconRefresh, IconTrash, IconX } from '@tabler/icons-react';
import { db } from '../../firebase';
import { SAMPLE_WRITING_TOPICS } from '../../data/writingTopics';
import './AdminWritingTopics.css';

const blankTopic = { taskType: 'Task 2', title: '', prompt: '', category: 'Discussion' };

export default function AdminWritingTopics() {
  const [topics, setTopics] = useState([]);
  const [form, setForm] = useState(blankTopic);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadTopics = async () => {
    setLoading(true); setError('');
    try { const snapshot = await getDocs(collection(db, 'writingTopics')); setTopics(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))); }
    catch (loadError) { console.error('Failed to load writing topics:', loadError); setError('Failed to load writing topics from Firestore.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadTopics(); }, []);
  const displayed = topics.filter((topic) => filter === 'All' || topic.taskType === filter);
  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event) => {
    event.preventDefault(); setError(''); setNotice('');
    if (!form.title.trim() || !form.prompt.trim()) { setError('Please enter a title and prompt.'); return; }
    try {
      if (editingId) { await updateDoc(doc(db, 'writingTopics', editingId), { ...form, updatedAt: serverTimestamp() }); setNotice('Updated topic successfully.'); }
      else { await addDoc(collection(db, 'writingTopics'), { ...form, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }); setNotice('Add topic successfully.'); }
      setForm(blankTopic); setEditingId(null); await loadTopics();
    } catch (saveError) { console.error('Failed to save writing topic:', saveError); setError('Failed to save writing topic.'); }
  };
  const edit = (topic) => { setEditingId(topic.id); setForm({ taskType: topic.taskType || 'Task 2', title: topic.title || '', prompt: topic.prompt || '', category: topic.category || '' }); };
  const remove = async (id) => { if (!window.confirm('Are you sure you want to delete this topic?')) return; try { await deleteDoc(doc(db, 'writingTopics', id)); setTopics((current) => current.filter((topic) => topic.id !== id)); setNotice('Deleted topic.'); } catch (deleteError) { console.error(deleteError); setError('Failed to delete topic.'); } };
  const seedSamples = async () => { try { await Promise.all(SAMPLE_WRITING_TOPICS.map((topic) => addDoc(collection(db, 'writingTopics'), { ...topic, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }))); await loadTopics(); setNotice('Added sample topics.'); } catch (seedError) { console.error(seedError); setError('Failed to add sample topics.'); } };

  return <div className="admin-writing-topics"><div className="admin-writing-topics__intro"><div><h2>Writing topic management</h2><p>Manage IELTS writing topics.</p></div><div><button className="admin-users__refresh" type="button" onClick={loadTopics}><IconRefresh size={16}/> Refresh</button>{!topics.length && <button className="admin-primary-button" type="button" onClick={seedSamples}><IconPlus size={16}/> Add sample topics</button>}</div></div>{error && <p className="admin-writing-topics__message error">{error}</p>}{notice && <p className="admin-writing-topics__message success">{notice}</p>}<div className="admin-writing-topics__layout"><section className="admin-users__panel"><div className="admin-users__toolbar"><div className="admin-users__filters">{['All','Task 1','Task 2'].map((item) => <button key={item} type="button" className={filter === item ? 'is-active' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div></div>{loading ? <p className="admin-users__state">Loading...</p> : displayed.length ? displayed.map((topic) => <article className="admin-writing-row" key={topic.id}><div><span className={topic.taskType === 'Task 1' ? 'task-one' : 'task-two'}>{topic.taskType}</span><strong>{topic.title}</strong><p>{topic.prompt}</p></div><aside><button type="button" onClick={() => edit(topic)}><IconEdit size={15}/></button><button type="button" onClick={() => remove(topic.id)}><IconTrash size={15}/></button></aside></article>) : <p className="admin-users__state">No topics found.</p>}</section><form className="admin-writing-form" onSubmit={submit}><div className="admin-writing-form__heading"><h3>{editingId ? 'Edit topic' : 'Add topic'}</h3>{editingId && <button type="button" onClick={() => { setEditingId(null); setForm(blankTopic); }}><IconX size={17}/></button>}</div><label>Task type<select value={form.taskType} onChange={(event) => updateForm('taskType', event.target.value)}><option>Task 1</option><option>Task 2</option></select></label><label>Title<input required value={form.title} onChange={(event) => updateForm('title', event.target.value)} placeholder="Topic title"/></label><label>Category<input value={form.category} onChange={(event) => updateForm('category', event.target.value)} placeholder="Discussion, Chart..."/></label><label>Prompt<textarea required value={form.prompt} onChange={(event) => updateForm('prompt', event.target.value)} placeholder="IELTS writing question..."/></label><button className="admin-primary-button" type="submit">{editingId ? 'Save changes' : 'Add topic'}</button></form></div></div>;
}
