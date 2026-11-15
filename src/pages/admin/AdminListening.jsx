import { useState } from 'react';
import { IconHeadphones, IconLink, IconMicrophone, IconPlus, IconSend, IconTrash, IconUpload } from '@tabler/icons-react';
import { doc, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../../firebase';
import './AdminListening.css';

const createQuestion = (id) => ({
  id,
  type: 'fill_blank',
  questionText: '',
  correctAnswer: '',
});

const initialQuestions = [createQuestion(1)];

export default function AdminListening() {
  const [testId, setTestId] = useState('');
  const [title, setTitle] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [questions, setQuestions] = useState(initialQuestions);
  const [saving, setSaving] = useState(false);

  const handleAudioFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      window.alert('please please select mot file audio hop le.');
      event.target.value = '';
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      window.alert('File audio not duoc vuot qua 50MB.');
      event.target.value = '';
      return;
    }
    setAudioFile(file);
    setAudioUrl('');
  };

  const handleQuestionChange = (index, field, value) => {
    setQuestions((current) => current.map((question, questionIndex) => (
      questionIndex === index ? { ...question, [field]: value } : question
    )));
  };

  const handleAddQuestion = () => {
    setQuestions((current) => [...current, createQuestion(current.length + 1)]);
  };

  const handleRemoveQuestion = (index) => {
    setQuestions((current) => current.length === 1
      ? current
      : current.filter((_, questionIndex) => questionIndex !== index)
        .map((question, questionIndex) => ({ ...question, id: questionIndex + 1 })));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!testI?.trim() || !title.trim() || (!audioUrl.trim() && !audioFile)) {
      window.alert('please please enter information de va Choose file audio hoac enter URL audio!');
      return;
    }

    setSaving(true);
    try {
      let savedAudioUrl = audioUrl.trim();
      if (audioFile) {
        const fileExtension = audioFile.name.split('.').pop() || 'audio';
        const audioRef = ref(storage, `listening_audio/${testI?.trim()}-${Date.now()}.${fileExtension}`);
        await uploadBytes(audioRef, audioFile, { contentType: audioFile.type });
        savedAudioUrl = await getDownloadURL(audioRef);
      }

      await setDoc(doc(db, 'listening_tests', testI?.trim()), {
        title: title.trim(),
        audioUrl: savedAudioUrl,
        questions,
      });
      window.alert('Da save de thi IELTS Listening len Firebase!');
      setTestI('');
      setTitle('');
      setAudioUrl('');
      setAudioFile(null);
      setQuestions(initialQuestions);
    } catch (error) {
      console.error('error khi save data Listening:', error);
      window.alert('error khi save data. please please thu lai.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-listening">
      <header className="admin-listening__intro">
        <div>
          <span className="admin-listening__eyebrow"><IconHeadphones size={15} /> Content studio</span>
          <h2>Listening test builder</h2>
          <p>Create and manage IELTS Listening tests in a clear, organized space for easy tracking.</p>
        </div>
        <div className="admin-listening__summary">
          <div><strong>{questions.length}</strong><span>Questions</span></div>
          <div><strong>MP3</strong><span>Audio format</span></div>
        </div>
      </header>

      <form onSubmit={handleSubmit}>
        <section className="admin-listening__card">
          <div className="admin-listening__section-heading">
            <div className="admin-listening__section-icon"><IconMicrophone size={19} /></div>
            <div><span className="admin-listening__step">01 / SETUP</span><h3>Information</h3><p>Enter the information for the Listening test.</p></div>
          </div>
          <div className="admin-listening__fields">
            <label>Test ID <span>Document ID</span><input value={testId} onChange={(event) => setTestId(event.target.value)} placeholder="cambridge-18-listening-1" required /></label>
            <label>Title <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="A conversation about travel plans" required /></label>
            <label className="admin-listening__audio-field">Audio file <span>Optional URL</span><div className="admin-listening__input-icon"><IconLink size={16} /><input type="url" value={audioUrl} onChange={(event) => { setAudioUrl(event.target.value); if (event.target.value) setAudioFile(null); }} placeholder="https://example.com/audio.mp3" /></div></label>
          </div>
          <div className="admin-listening__upload">
            <label className="admin-listening__upload-label" htmlFor="listening-audio-file"><IconUpload size={18} /><span><strong>{audioFile ? audioFile.name : 'Upload file audio'}</strong><small>{audioFile ? `${(audioFile.size / (1024 * 1024)).toFixe(2)} MB · San sang upload` : 'MP3, WAV hoac M4A · Toi da 50MB'}</small></span><em>select file</em></label>
            <input id="listening-audio-file" type="file" accept="audio/*" onChange={handleAudioFileChange} />
          </div>
          <div className="admin-listening__audio-preview"><IconHeadphones size={17} /><span>Audio source</span><strong>{audioFile ? `${audioFile.name} · ready to upload` : audioUrl || 'Audio not yet selected'}</strong></div>
        </section>

        <section className="admin-listening__card">
          <div className="admin-listening__section-heading">
            <div className="admin-listening__section-icon admin-listening__section-icon--green"><IconSend size={18} /></div>
            <div><span className="admin-listening__step">02 / QUESTIONS</span><h3>Questions and Answers</h3><p>Add and manage questions and answers for the listening test.</p></div>
            <button type="button" className="admin-listening__secondary-button" onClick={handleAddQuestion}><IconPlus size={16} />Add question</button>
          </div>
          <div className="admin-listening__questions">
            {questions.map((question, questionIndex) => (
              <article className="admin-listening__question" key={question.id}>
                <div className="admin-listening__question-heading"><span className="admin-listening__question-number">{String(question.id).padStart(2, '0')}</span><div><strong>question question {question.id}</strong><small>Question configuration</small></div><button type="button" onClick={() => handleRemoveQuestion(questionIndex)} disabled={questions.length === 1} aria-label={`delete question question ${question.id}`}><IconTrash size={16} /></button></div>
                <div className="admin-listening__question-fields">
                  <label>Question<select value={question.type} onChange={(event) => handleQuestionChange(questionIndex, 'type', event.target.value)}><option value="fill_blank">Fill in the blanks</option><option value="multiple_choice">Multiple Choice</option></select></label>
                  <label>Correct Answer <span>Write in uppercase or lowercase as appropriate</span><input value={question.correctAnswer} onChange={(event) => handleQuestionChange(questionIndex, 'correctAnswer', event.target.value)} placeholder="Vi du: 250" required /></label>
                </div>
                <label className="admin-listening__question-text"><span>Question Text</span><input value={question.questionText} onChange={(event) => handleQuestionChange(questionIndex, 'questionText', event.target.value)} placeholder="1. The total cost of the trip is ........ pounds." /></label>
              </article>
            ))}
          </div>
        </section>

        <div className="admin-listening__actions"><span><IconHeadphones size={15} /> Data will be saved to Firestore</span><button className="admin-listening__save" type="submit" disabled={saving}>{saving ? 'currently save...' : 'save de thi'}</button></div>
      </form>
    </div>
  );
}
