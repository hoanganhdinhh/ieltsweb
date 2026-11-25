// // src/pages/user/IeltsSpeaking.jsx
// import React, { useState, useRef } from 'react';
// import { db, storage } from '../../firebase'; 
// import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
// import { collection, addDoc, serverTimestamp } from "firebase/firestore";

// export default function IeltsSpeaking() {
//   const [isRecording, setIsRecording] = useState(false);
//   const [audioUrl, setAudioUrl] = useState(null);
//   const [audioBlob, setAudioBlob] = useState(null);
//   const [isUploading, setIsUploading] = useState(false);
//   const [aiFeedback, setAiFeedback] = useState(null);

//   const mediaRecorderRef = useRef(null);
//   const audioChunksRef = useRef([]);

//   // Mock data question question Part 2
//   const currentTopic = {
//     id: "speaking-p2-01",
//     title: "Describe a beautiful place you visited in your country.",
//     cueCards: [
//       "Where this place is",
//       "When you visited it",
//       "What you did there",
//       "And explain why you think it is beautiful."
//     ]
//   };

//   // --- Ham start ghi am ---
//   const startRecording = async () => {
//     audioChunksRef.current = [];
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//       const mediaRecorder = new MediaRecorder(stream);
//       mediaRecorderRef.current = mediaRecorder;

//       mediaRecorder.ondataavailable = (event) => {
//         if (event.data.size > 0) {
//           audioChunksRef.current.push(event.data);
//         }
//       };

//       mediaRecorder.onstop = () => {
//         const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
//         setAudioBlob(audioBlob);
//         setAudioUrl(URL.createObjectURL(audioBlob));
//         // Tat tat ca cac track micro sau khi correct xong
//         stream.getTracks().forEach(track => track.stop());
//       };

//       mediaRecorder.start();
//       setIsRecording(true);
//     } catch (err) {
//       alert("not the truy cap Microphone your. please please cap permission!");
//       console.error(err);
//     }
//   };

//   // --- Ham correct ghi am ---
//   const stopRecording = () => {
//     if (mediaRecorderRef.current && isRecording) {
//       mediaRecorderRef.current.stop();
//       setIsRecording(false);
//     }
//   };

//   // --- Ham nop bai & save file len Firebase Storage ---
//   const handleSubmitRecording = async () => {
//     if (!audioBlob) return alert("you not yet ghi am bai noi!");
//     setIsUploading(true);

//     try {
//       // 1. Day file am bar len Firebase Storage
//       const fileId = `${Date.now()}.wav`;
//       const storageRef = ref(storage, `speaking_records/${fileId}`);
//       await uploadBytes(storageRef, audioBlob);
//       const downloadUrl = await getDownloadURL(storageRef);

//       // 2. save information you ghi vao Firestore collection "speaking_results"
//       await addDoc(collection(db, "speaking_results"), {
//         userId: "user_logged_in", // Tich hop auth context o day
//         topicId: currentTopic.id,
//         audioUrl: downloadUrl,
//         submittedAt: serverTimestamp()
//       });

//       alert("Da load bai noi len system successful!");

//       // 3. Gia lap AI part tich bai noi (Sau nay you se fetch result tu Backend AI your)
//       setAiFeedback({
//         transcription: "This is a mock text converted from your audio speech...",
//         fluency: "7.0 - Good pacing with minimal hesitation.",
//         vocabulary: "6.5 - Try to use more collocations like 'breathtaking scenery' instead of 'beautiful place'.",
//         grammar: "6.5 - Pay attention to past tense verbs (e.g., 'I go' -> 'I went')."
//       });

//     } catch (error) {
//       console.error("error khi load file:", error);
//       alert("Xay ra error trong qua trinh dong bo am bar.");
//     } finally {
//       setIsUploading(false);
//     }
//   };

//   return (
//     <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden bg-white">
//       {/* COT TRAI: question question (CUE CARD) */}
//       <div className="w-1/2 p-6 overflow-y-auto border-r border-gray-200">
//         <span className="bg-red-100 text-red-700 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider">IELTS Speaking Part 2</span>
//         <h1 className="text-2xl font-bold text-gray-900 mt-4 mb-4">{currentTopic.title}</h1>
        
//         <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 space-y-3">
//           <p className="font-semibold text-gray-700">You should say:</p>
//           <ul className="list-disc pl-5 space-y-2 text-gray-600">
//             {currentTopic.cueCards.map((card, i) => (
//               <li key={i}>{card}</li>
//             ))}
//           </ul>
//         </div>
//       </div>

//       {/* COT PHAI: TRINH GHI AM & receive XET AI */}
//       <div className="w-1/2 p-6 overflow-y-auto bg-gray-50 flex flex-col justify-between">
//         <div className="space-y-6">
//           <h2 className="text-xl font-bold text-gray-800 border-b pb-2">Recorder & Feedback</h2>
          
//           {/* area Ghi am */}
//           <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex flex-col items-center justify-center space-y-4">
//             {isRecording ? (
//               <div className="flex items-center space-x-2 text-red-600 animate-pulse">
//                 <span className="h-3 w-3 bg-red-600 rounded-full"></span>
//                 <span className="font-bold">currently ghi am bai noi...</span>
//               </div>
//             ) : (
//               <span className="text-sm text-gray-500">receive nut ben duoi de start tra error</span>
//             )}

//             <div className="flex space-x-4">
//               {!isRecording ? (
//                 <button onClick={startRecording} className="bg-red-600 text-white font-semibold px-6 py-3 rounded-full hover:bg-red-700 shadow-md transition">
//                   🎤 Start Recording
//                 </button>
//               ) : (
//                 <button onClick={stopRecording} className="bg-gray-800 text-white font-semibold px-6 py-3 rounded-full hover:bg-gray-900 shadow-md transition">
//                   ⏹ Stop Recording
//                 </button>
//               )}
//             </div>

//             {/* Trinh phat lai Audio da ghi */}
//             {audioUrl && (
//               <div className="w-full pt-4 border-t text-center space-y-2">
//                 <p className="text-xs font-semibold text-gray-500">Nghe lai bai noi your:</p>
//                 <audio src={audioUrl} controls className="w-full" />
//                 <button 
//                   onClick={handleSubmitRecording} 
//                   disabled={isUploading}
//                   className="w-full bg-blue-600 text-white text-sm py-2 rounded hover:bg-blue-700 transition font-medium"
//                 >
//                   {isUploading ? "currently load data am bar len Firebase..." : "Nop bai de cham score AI"}
//                 </button>
//               </div>
//             )}
//           </div>

//           {/* area Hien result part Tich (Mock AI Feedback) */}
//           {aiFeedback && (
//             <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-5 space-y-3">
//               <h3 className="text-md font-bold text-blue-800 flex items-center">✨ AI Evaluation (Du kien)</h3>
//               <div className="text-sm space-y-2">
//                 <p><strong className="text-gray-700">Bai dich van you (Transcription):</strong> <span className="text-gray-600 italic">"{aiFeedback.transcription}"</span></p>
//                 <p><strong className="text-gray-700">Do troi chay (Fluency & Coherence):</strong> {aiFeedback.fluency}</p>
//                 <p><strong className="text-gray-700">Von vocabulary (Lexical Resource):</strong> {aiFeedback.vocabulary}</p>
//                 <p><strong className="text-gray-700">Ngu phap (Grammar Range & Accuracy):</strong> {aiFeedback.grammar}</p>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useState, useRef } from 'react';
import axios from 'axios';

const speakingApiUrl = import.meta.env.VITE_SPEAKING_API_URL || 'http://localhost:5002';
const defaultQuestion = 'Describe a memorable event in your life.';
const criterionLabels = {
  FC: 'Fluency & Coherence',
  LR: 'Lexical Resource',
  GRA: 'Grammatical Range & Accuracy',
  P: 'Pronunciation',
};

const getScoreEntries = (scores) => {
  if (!scores || typeof scores !== 'object' || Array.isArray(scores)) return [];
  return Object.entries(scores).filter(([, score]) => typeof score === 'number' && Number.isFinite(score));
};

const getFeedbackEntries = (feedback) => {
  if (typeof feedback === 'string') return [['Overall Feedback', feedback]];
  if (!feedback || typeof feedback !== 'object' || Array.isArray(feedback)) return [];
  return Object.entries(feedback).filter(([, text]) => typeof text === 'string' && text.trim());
};

function IeltsSpeakingEvaluator() {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState('');
  const [question, setQuestion] = useState(defaultQuestion);
  const [transcript, setTranscript] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Start recording
  const startRecording = async () => {
    try {
      setError('');
      setAudioBlob(null);
      setAudioUrl('');
      setTranscript('');
      setEvaluation(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      setError('Can not access microphone. Please grant microphone permission to the browser.');
      console.error('Can not access microphone:', err);
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (!mediaRecorderRef.current || !isRecording) return;
    mediaRecorderRef.current.stop();
    setIsRecording(false);
  };

  // send audio file to backend API for evaluation
  const handleEvaluate = async () => {
    if (!audioBlob || !question.trim()) {
      setError('Please enter a question before evaluating.');
      return;
    }
    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', audioBlob, 'speaking.webm');
    formData.append('prompt_question', question.trim());

    try {
      // Call backend API to evaluate the speaking audio
      const response = await axios.post(`${speakingApiUrl}/api/evaluate-speaking`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setTranscript(response.data.transcript);
      setEvaluation(response.data.evaluation);
    } catch (error) {
      setError(
        error.response?.data?.error ||
        (error.request
          ? 'Cannot connect to the Speaking API. Check that its server is running.'
          : 'Unable to send the recording. Please try again.')
      );
      console.error('Error when evaluating:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={styles.page}>
      <section style={styles.shell}>
        <div style={styles.hero}>
          <div>
            <span style={styles.eyebrow}>IELTS SPEAKING</span>
            <h1 style={styles.title}>Practice Speaking with AI</h1>
            <p style={styles.subtitle}>Enter your IELTS speaking questions, record your answers, and receive feedback based on IELTS criteria.</p>
          </div>
          <div style={styles.heroBadge}>🎙️</div>
        </div>

        <div style={styles.content}>
          <label htmlFor="speaking-question" style={styles.label}>Practice Question</label>
          <textarea
            id="speaking-question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Enter your IELTS Speaking question here..."
            rows={3}
            disabled={isRecording || loading}
            style={styles.questionInput}
          />
          <p style={styles.hint}>Example: Describe a skill you would like to learn.</p>

          <div style={styles.recorderCard}>
            <div style={styles.statusRow}>
              <span style={{ ...styles.statusDot, backgroundColor: isRecording ? '#ef4444' : '#22c55e' }} />
              <span>{isRecording ? 'Recording...' : 'Ready to record'}</span>
            </div>
            <p style={styles.currentQuestion}><b>Question:</b> {question || 'No question entered'}</p>
            {!isRecording ? (
              <button onClick={startRecording} disabled={!question.trim() || loading} style={{ ...styles.primaryButton, opacity: !question.trim() || loading ? 0.55 : 1 }}>
                <span>●</span> Start Recording
              </button>
            ) : (
              <button onClick={stopRecording} style={styles.stopButton}>
                <span>■</span> Stop Recording
              </button>
            )}
          </div>

          {audioBlob && (
            <div style={styles.audioCard}>
              <div>
                <strong>Your Recording</strong>
                <span style={styles.audioHint}>Listen before submitting</span>
              </div>
              <audio controls src={audioUrl} style={styles.audio} />
              <button onClick={handleEvaluate} disabled={loading} style={{ ...styles.evaluateButton, opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Analyzing...' : 'Submit & Get Score'}
              </button>
            </div>
          )}

          {error && <div style={styles.error}>{error}</div>}

          {transcript && (
            <div style={styles.resultCard}>
              <span style={styles.resultLabel}>TRANSCRIPT</span>
              <p style={styles.transcript}>"{transcript}"</p>
            </div>
          )}

          {evaluation && (
            <div style={styles.evaluationCard}>
              <div style={styles.evaluationHeader}>
                <div>
                  <span style={styles.resultLabel}>AI EVALUATION</span>
                  <h2 style={styles.resultTitle}>IELTS Scoring Results</h2>
                </div>
                {typeof evaluation.overall_band === 'number' && Number.isFinite(evaluation.overall_band) && (
                  <div style={styles.overallBand}>
                    <span style={styles.overallBandLabel}>OVERALL BAND</span>
                    <strong style={styles.overallBandValue}>{evaluation.overall_band}</strong>
                    <small>out of 9</small>
                  </div>
                )}
              </div>

              {getScoreEntries(evaluation.criteria_scores).length > 0 && (
                <div style={styles.scoreGrid}>
                  {getScoreEntries(evaluation.criteria_scores).map(([criterion, score]) => (
                    <div key={criterion} style={styles.scoreItem}>
                      <span style={styles.scoreName}>{criterionLabels[criterion] || criterion}</span>
                      <strong style={styles.scoreValue}>{score}<small> / 9</small></strong>
                    </div>
                  ))}
                </div>
              )}

              {getFeedbackEntries(evaluation.feedback).length > 0 && (
                <section style={styles.feedbackSection}>
                  <h3 style={styles.sectionTitle}>Examiner feedback</h3>
                  <div style={styles.feedbackList}>
                    {getFeedbackEntries(evaluation.feedback).map(([criterion, text]) => (
                      <article key={criterion} style={styles.feedbackItem}>
                        <h4 style={styles.feedbackItemTitle}>{criterionLabels[criterion] || criterion.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())}</h4>
                        <p style={styles.feedbackItemText}>{text}</p>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {typeof evaluation.improved_version === 'string' && evaluation.improved_version.trim() && (
                <section style={styles.improvedVersion}>
                  <h3 style={styles.sectionTitle}>Improved answer</h3>
                  <p style={styles.improvedVersionText}>{evaluation.improved_version}</p>
                </section>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

const styles = {
  page: { minHeight: '100vh', padding: '40px 20px', boxSizing: 'border-box', background: 'linear-gradient(135deg, #eff6ff 0%, #f8fafc 52%, #eef2ff 100%)', fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif' },
  shell: { maxWidth: '760px', margin: '0 auto', overflow: 'hidden', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '24px', boxShadow: '0 24px 70px rgba(30, 64, 175, 0.12)' },
  hero: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', padding: '32px 36px', color: '#fff', background: 'linear-gradient(120deg, #1d4ed8, #4f46e5)' },
  eyebrow: { fontSize: '11px', fontWeight: '800', letterSpacing: '1.8px', opacity: 0.8 },
  title: { margin: '10px 0 6px', fontSize: '32px', lineHeight: 1.15, color: '#f1f5f9', fontWeight: '650' },
  subtitle: { maxWidth: '520px', margin: 0, color: '#dbeafe', lineHeight: 1.6 },
  heroBadge: { display: 'grid', placeItems: 'center', minWidth: '64px', height: '64px', borderRadius: '20px', background: 'rgba(255,255,255,0.16)', fontSize: '30px' },
  content: { padding: '32px 36px' },
  label: { display: 'block', marginBottom: '9px', color: '#1e293b', fontSize: '14px', fontWeight: '750' },
  questionInput: { width: '100%', boxSizing: 'border-box', resize: 'vertical', padding: '14px 16px', border: '1px solid #cbd5e1', borderRadius: '12px', outline: 'none', color: '#0f172a', font: 'inherit', lineHeight: 1.5 },
  hint: { margin: '8px 0 24px', color: '#64748b', fontSize: '12px' },
  recorderCard: { padding: '22px', border: '1px solid #dbeafe', borderRadius: '16px', background: '#f8fbff' },
  statusRow: { display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontSize: '13px', fontWeight: '700' },
  statusDot: { width: '9px', height: '9px', borderRadius: '50%' },
  currentQuestion: { margin: '16px 0 20px', color: '#334155', lineHeight: 1.6 },
  primaryButton: { width: '100%', padding: '13px 18px', border: 0, borderRadius: '10px', background: '#2563eb', color: '#fff', fontSize: '14px', fontWeight: '750', cursor: 'pointer' },
  stopButton: { width: '100%', padding: '13px 18px', border: 0, borderRadius: '10px', background: '#dc2626', color: '#fff', fontSize: '14px', fontWeight: '750', cursor: 'pointer' },
  audioCard: { display: 'grid', gap: '14px', marginTop: '18px', padding: '20px', border: '1px solid #e2e8f0', borderRadius: '16px', background: '#fff' },
  audioHint: { display: 'block', marginTop: '4px', color: '#64748b', fontSize: '12px' },
  audio: { width: '100%' },
  evaluateButton: { padding: '13px 18px', border: 0, borderRadius: '10px', background: '#0f172a', color: '#fff', fontSize: '14px', fontWeight: '750', cursor: 'pointer' },
  error: { marginTop: '18px', padding: '12px 14px', border: '1px solid #fecaca', borderRadius: '10px', background: '#fef2f2', color: '#b91c1c', fontSize: '13px' },
  resultCard: { marginTop: '24px', padding: '20px', borderLeft: '4px solid #2563eb', borderRadius: '12px', background: '#eff6ff' },
  evaluationCard: { marginTop: '16px', padding: '20px', border: '1px solid #c7d2fe', borderRadius: '12px', background: '#eef2ff' },
  evaluationHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '18px' },
  resultLabel: { color: '#4f46e5', fontSize: '11px', fontWeight: '800', letterSpacing: '1.4px' },
  resultTitle: { margin: '8px 0 0', color: '#1e1b4b', fontSize: '20px' },
  overallBand: { display: 'grid', justifyItems: 'center', minWidth: '100px', padding: '10px 14px', borderRadius: '12px', color: '#fff', background: '#4338ca' },
  overallBandLabel: { fontSize: '9px', fontWeight: '800', letterSpacing: '1px' },
  overallBandValue: { fontSize: '30px', lineHeight: 1.15 },
  scoreGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '10px' },
  scoreItem: { display: 'grid', gap: '8px', padding: '14px', border: '1px solid #dbeafe', borderRadius: '10px', background: '#fff' },
  scoreName: { color: '#475569', fontSize: '12px', fontWeight: '650' },
  scoreValue: { color: '#1e1b4b', fontSize: '22px' },
  feedbackSection: { marginTop: '22px' },
  sectionTitle: { margin: '0 0 12px', color: '#1e1b4b', fontSize: '15px' },
  feedbackList: { display: 'grid', gap: '10px' },
  feedbackItem: { padding: '14px', borderLeft: '3px solid #818cf8', borderRadius: '8px', background: '#fff' },
  feedbackItemTitle: { margin: '0 0 6px', color: '#334155', fontSize: '13px' },
  feedbackItemText: { margin: 0, color: '#475569', fontSize: '13px', lineHeight: 1.65 },
  improvedVersion: { marginTop: '18px', padding: '16px', border: '1px solid #bbf7d0', borderRadius: '10px', background: '#f0fdf4' },
  improvedVersionText: { margin: 0, color: '#334155', fontSize: '13px', lineHeight: 1.7 },
  transcript: { margin: '10px 0 0', color: '#334155', lineHeight: 1.7 },
};

export default React.memo(IeltsSpeakingEvaluator);
