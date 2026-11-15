import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { IconBook2, IconSearch, IconSparkles } from '@tabler/icons-react';
import { db } from '../../firebase';
import './WritingTopics.css';

export default function WritingTopics() {
  const [topics, setTopics] = useState([]);
  const [taskType, setTaskType] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'writingTopics'),
      (snapshot) => {
        setTopics(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
        setError('');
        setLoading(false);
      },
      (error) => {
        console.error('Error loading writing topics:', error);
        setError('Unable to load writing topics. Please try again later.');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const visibleTopics = useMemo(() => {
    const query = search.trim().toLowerCase();
    return topics.filter((topic) =>
      (taskType === 'All' || topic.taskType === taskType) &&
      (!query || `${topic.title} ${topic.prompt} ${topic.category}`.toLowerCase().includes(query))
    );
  }, [topics, taskType, search]);

  return (
    <div className="writing-topics">
      <div className="writing-topics__hero">
        <div><span className="writing-topics__eyebrow"><IconSparkles size={14} /> Practice library</span><h1>IELTS Writing Topics</h1><p>Select a topic to start practicing your writing skills.</p></div>
        <IconBook2 size={54} stroke={1.2} />
      </div>
      <div className="writing-topics__toolbar"><label><IconSearch size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search topics..." /></label><div>{['All', 'Task 1', 'Task 2'].map((option) => <button key={option} className={taskType === option ? 'is-active' : ''} type="button" onClick={() => setTaskType(option)}>{option}</button>)}</div></div>
      {error && <p className="writing-topics__state">{error}</p>}
      {!error && loading ? <p className="writing-topics__state">Loading topics...</p> : !error && <div className="writing-topics__grid">{visibleTopics.map((topic, index) => <article className="writing-topic-card" key={topic.id || `${topic.taskType}-${index}`}><div className="writing-topic-card__meta"><span className={`writing-topic-card__task writing-topic-card__task--${topic.taskType === 'Task 1' ? 'one' : 'two'}`}>{topic.taskType}</span><span>{topic.category || 'IELTS Writing'}</span></div><h2>{topic.title}</h2><p>{topic.prompt}</p><button type="button" onClick={() => window.location.href = `/writing?topic=${encodeURIComponent(topic.prompt)}&task=${encodeURIComponent(topic.taskType)}`}>Use this topic →</button></article>)}</div>}
      {!error && !loading && visibleTopics.length === 0 && <p className="writing-topics__state">not tim thay topic phu hop.</p>}
    </div>
  );
}
