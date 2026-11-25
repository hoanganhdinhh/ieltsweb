import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { auth } from '../../firebase';
import { signOut } from 'firebase/auth';
import axios from 'axios';
import { useWritingHistory } from '../../context/WritingHistoryContext';
import './IeltsWriting.css';


export default function IeltsWriting() {
  const [taskType, setTaskType] = useState('Task 2');
  const [question, setQuestion] = useState('');
  const [essay, setEssay] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [selectedHistory, setSelectedHistory] = useState(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { history, loading: historyLoading, saveWritingHistory } = useWritingHistory();

  React.useEffect(() => {
    const suggestedTopic = searchParams.get('topic');
    const suggestedTask = searchParams.get('task');
    if (suggestedTopic) setQuestion(suggestedTopic);
    if (suggestedTask === 'Task 1' || suggestedTask === 'Task 2') setTaskType(suggestedTask);
  }, [searchParams]);

  // Ham currently xuat
  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  // Ham send bai van sang API Flask de cham score
  const handleSubmitEssay = async (e) => {
    e.preventDefault();
    if (!essay.trim()) {
      setError('Please enter your essay before submitting.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await axios.post('https://ieltsapi.hoanganh.cloud/score', {
        question: question || "General IELTS writing question",
        essay: essay,
        task_type: taskType
      });
      
      setResult(response.data);

      try {
        await saveWritingHistory({
          taskType,
          question: question || 'General IELTS writing question',
          essay,
          result: response.data,
        });
      } catch (saveError) {
        console.error('Error saving writing history:', saveError);
        setError('Failed to save writing history. Please try again later.');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to connect to AI Scoring server. Make sure Flask is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="writing-page" style={styles.container}>
      {/* Header dieu huong nhanh */}
      <header className="writing-header" style={styles.header}>
        <h1 style={styles.logo}>IELTS Writing Scoring AI</h1>
        <button
          type="button"
          onClick={() => navigate('/writing-topics')}
          style={styles.topicsBtn}
        >
          Writing Topics
        </button>
      </header>

      <div className="writing-workspace" style={styles.workspace}>
        {/* VUNG 1: FORM enter LIEU BAI LAM */}
        <div className="writing-pane writing-form-pane" style={styles.leftPane}>
          <h2 style={styles.sectionTitle}>Submit Your Essay</h2>
          <form onSubmit={handleSubmitEssay}>
            
            <div style={styles.inputGroup}>
              <label style={styles.label}>Select Task Type</label>
              <div style={styles.radioGroup}>
                <label style={styles.radioLabel}>
                  <input type="radio" name="taskType" value="Task 1" checked={taskType === 'Task 1'} onChange={() => setTaskType('Task 1')} /> Task 1
                </label>
                <label style={styles.radioLabel}>
                  <input type="radio" name="taskType" value="Task 2" checked={taskType === 'Task 2'} onChange={() => setTaskType('Task 2')} /> Task 2
                </label>
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Question / Topic (Optional)</label>
              <textarea 
                placeholder="Type or paste your IELTS writing question or topic here..." 
                value={question} 
                onChange={(e) => setQuestion(e.target.value)}
                style={{ ...styles.input, height: '80px', resize: 'none' }}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Your Essay</label>
              <textarea 
                placeholder="Type or paste your essay here (Minimum 150-250 words recommended)..." 
                value={essay} 
                onChange={(e) => setEssay(e.target.value)}
                style={{ ...styles.input, height: '300px', fontFamily: 'monospace' }}
                required
              />
            </div>

            <button type="submit" disabled={loading} style={styles.submitBtn}>
              {loading ? 'AI is analyzing your essay...' : 'Submit for AI Scoring'}
            </button>
          </form>
          {error && <p style={styles.errorText}>{error}</p>}
        </div>

        {/* VUNG 2: display result TU FLASK */}
        <div className="writing-pane writing-result-pane" style={styles.rightPane}>
          <h2 style={styles.sectionTitle}>AI Evaluation Result</h2>
          
          {!result && !loading && (
            <div style={styles.emptyState}>
              <p>Your detailed score breakdown and analytical feedback will appear here after submission.</p>
            </div>
          )}

          {loading && (
            <div style={styles.emptyState}>
              <div style={styles.spinner}></div>
              <p style={{ marginTop: '15px' }}>Analyzing linguistic features & scoring rubrics...</p>
            </div>
          )}

          {result && (
            <div className="writing-result-card" style={styles.resultCard}>
              {/* score total Band Score */}
              <div style={styles.scoreHeader}>
                <div style={styles.finalBadge}>
                  <span style={styles.badgeLabel}>FINAL BAND</span>
                  <span style={styles.badgeValue}>{result.final_band_score}</span>
                </div>
                <div style={styles.subScores}>
                  <p><b>ML Model Score:</b> {result.ml_overall_score}</p>
                  <p><b>Rubric Score:</b> {result.rubric_overall_score}</p>
                </div>
              </div>

              {/* score chi tiet 4 tieu chi chuan IELTS */}
              <h3 style={styles.subTitle}>Criteria Breakdown</h3>
              <div style={styles.grid}>
                <div style={styles.gridItem}>
                  <b>Task Achievement:</b> {result.criteria_scores?.task_achievement}
                </div>
                <div style={styles.gridItem}>
                  <b>Coherence & Cohesion:</b> {result.criteria_scores?.coherence_cohesion}
                </div>
                <div style={styles.gridItem}>
                  <b>Lexical Resource:</b> {result.criteria_scores?.lexical_resource}
                </div>
                <div style={styles.gridItem}>
                  <b>Grammar Range & Accuracy:</b> {result.criteria_scores?.grammar_range_accuracy}
                </div>
              </div>

              {/* Feedback chi tiet
              <h3 style={styles.subTitle}>Detailed Feedback</h3>
              <div style={styles.feedbackBox}>
                <p><b>Analysis details:</b> {result.details || "N/A"}</p>
                <div style={styles.divider}></div>
                <p style={{ whiteSpace: 'pre-line' }}><b>AI Feedback & Suggestions:</b><br />{result.feedback || "No specific feedback available."}</p>
              </div> */}

              {/* Feedback chi tiet */}
                <h3 style={styles.subTitle}>Detailed Feedback</h3>
                <div style={styles.feedbackBox}>
                <p><b>Linguistic Analysis Details:</b></p>
                {result.details && typeof result.details === 'object' ? (
                    <ul style={{ paddingLeft: '20px', margin: '5px 0', fontSize: '13px' }}>
                    <li><b>Word Count:</b> {result.details.word_count || 0} words</li>
                    <li><b>Sentence Count:</b> {result.details.sentence_count || 0} sentences</li>
                    <li><b>Paragraphs:</b> {result.details.paragraph_count || 0}</li>
                    <li><b>Grammar Errors:</b> {result.details.grammar_errors || 0} ({result.details.grammar_error_rate || 0}%)</li>
                    <li><b>Spelling Errors:</b> {result.details.spelling_errors || 0}</li>
                    <li><b>Academic Words:</b> {result.details.academic_words || 0}</li>
                    <li><b>Linking Words:</b> {result.details.linking_words || 0}</li>
                    <li><b>Complex Structures:</b> {result.details.complex_structures || 0}</li>
                    </ul>
                ) : (
                    <p style={{ fontSize: '13px' }}>{String(result.details || "N/A")}</p>
                )}
                
                <div style={styles.divider}></div>
                <p style={{ whiteSpace: 'pre-line', fontSize: '14px' }}>
                    <b>AI Feedback & Suggestions:</b><br />
                    {result.feedback || "No specific feedback available."}
                </p>
                </div>

            </div>
          )}
        </div>
      </div>

      <section className="writing-history" style={styles.historySection}>
        <h2 style={styles.sectionTitle}>Recent Writing History</h2>
        {historyLoading ? (
          <p>Loading history...</p>
        ) : history.length === 0 ? (
          <p>No saved writing submissions yet.</p>
        ) : (
          <div style={styles.historyList}>
            {history.map((item) => (
              <div key={item.id} style={styles.historyItem}>
                <div>
                  <b>{item.taskType}</b>
                  <p style={styles.historyQuestion}>{item.question}</p>
                  <small>
                    {item.createdAt?.toDate
                      ? item.createdAt.toDate().toLocaleString()
                      : 'Just now'}
                  </small>
                </div>
                <strong style={styles.historyScore}>
                  Band {item.result?.final_band_score ?? 'N/A'}
                </strong>
                <button
                  type="button"
                  style={styles.historyDetailBtn}
                  onClick={() => setSelectedHistory(item)}
                >
                  View details
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {selectedHistory && (
        <div
          style={styles.modalBackdrop}
          role="presentation"
          onClick={() => setSelectedHistory(null)}
        >
          <section
            style={styles.detailModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="writing-history-detail-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.detailHeader}>
              <div>
                <span style={styles.detailTask}>{selectedHistory.taskType}</span>
                <h2 id="writing-history-detail-title" style={styles.detailTitle}>
                  Writing submission details
                </h2>
                <small>
                  {selectedHistory.createdAt?.toDate
                    ? selectedHistory.createdAt.toDate().toLocaleString()
                    : 'Just now'}
                </small>
              </div>
              <button
                type="button"
                style={styles.closeBtn}
                aria-label="Close writing history details"
                onClick={() => setSelectedHistory(null)}
              >
                ×
              </button>
            </div>

            <div style={styles.detailContent}>
              <div style={styles.detailSection}>
                <h3 style={styles.detailSectionTitle}>Question / Topic</h3>
                <p>{selectedHistory.question || 'No question provided.'}</p>
              </div>

              <div style={styles.detailSection}>
                <h3 style={styles.detailSectionTitle}>Your Essay</h3>
                <p style={styles.essayText}>{selectedHistory.essay || 'No essay content available.'}</p>
              </div>

              <div style={styles.detailSection}>
                <h3 style={styles.detailSectionTitle}>Score Breakdown</h3>
                <div style={styles.detailScoreGrid}>
                  <div><b>Final Band </b><strong>{selectedHistory.result?.final_band_score ?? 'N/A'}</strong></div>
                  <div><b>ML Model </b><strong>{selectedHistory.result?.ml_overall_score ?? 'N/A'}</strong></div>
                  <div><b>Rubric </b><strong>{selectedHistory.result?.rubric_overall_score ?? 'N/A'}</strong></div>
                  <div><b>Task Achievement </b><strong>{selectedHistory.result?.criteria_scores?.task_achievement ?? 'N/A'}</strong></div>
                  <div><b>Coherence & Cohesion </b><strong>{selectedHistory.result?.criteria_scores?.coherence_cohesion ?? 'N/A'}</strong></div>
                  <div><b>Lexical Resource </b><strong>{selectedHistory.result?.criteria_scores?.lexical_resource ?? 'N/A'}</strong></div>
                  <div><b>Grammar Range & Accuracy </b><strong>{selectedHistory.result?.criteria_scores?.grammar_range_accuracy ?? 'N/A'}</strong></div>
                </div>
              </div>

              <div style={styles.detailSection}>
                <h3 style={styles.detailSectionTitle}>Detailed Feedback</h3>
                {selectedHistory.result?.details && typeof selectedHistory.result.details === 'object' && (
                  <ul style={styles.detailMetrics}>
                    <li><b>Word Count:</b> {selectedHistory.result.details.word_count || 0}</li>
                    <li><b>Sentence Count:</b> {selectedHistory.result.details.sentence_count || 0}</li>
                    <li><b>Grammar Errors:</b> {selectedHistory.result.details.grammar_errors || 0}</li>
                    <li><b>Spelling Errors:</b> {selectedHistory.result.details.spelling_errors || 0}</li>
                    <li><b>Academic Words:</b> {selectedHistory.result.details.academic_words || 0}</li>
                    <li><b>Linking Words:</b> {selectedHistory.result.details.linking_words || 0}</li>
                  </ul>
                )}
                <p style={styles.feedbackText}>
                  {selectedHistory.result?.feedback || 'No specific feedback available.'}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f6f8fa', fontFamily: '-apple-system, system-ui, sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 30px', background: '#fff', borderBottom: '1px solid #e1e4e8' },
  logo: { fontSize: '20px', fontWeight: '700', color: '#23272f' },
  topicsBtn: { padding: '9px 16px', background: '#087ea4', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' },
  logoutBtn: { padding: '8px 16px', background: '#transparent', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' },
  workspace: { display: 'flex', gap: '30px', padding: '30px', maxWidth: '1400px', margin: '0 auto', boxSizing: 'border-box' },
  historySection: { maxWidth: '1340px', margin: '0 auto 30px', padding: '30px', background: '#fff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' },
  historyList: { display: 'grid', gap: '10px' },
  historyItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', padding: '14px', border: '1px solid #e1e4e8', borderRadius: '8px' },
  historyQuestion: { margin: '5px 0', color: '#57606a', fontSize: '14px' },
  historyScore: { color: '#087ea4', whiteSpace: 'nowrap' },
  historyDetailBtn: { padding: '8px 12px', color: '#2563eb', background: '#f5f8ff', border: '1px solid #cbd8f5', borderRadius: '7px', cursor: 'pointer', fontWeight: '600', whiteSpace: 'nowrap' },
  modalBackdrop: { position: 'fixed', top: '70px', right: 0, bottom: 0, left: 0, zIndex: 20, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', overflowY: 'auto', padding: '20px', background: 'rgba(23, 32, 51, 0.48)' },
  detailModal: { width: 'min(760px, 100%)', maxHeight: 'calc(100vh - 110px)', overflowY: 'auto', background: '#fff', borderRadius: '16px', boxShadow: '0 24px 70px rgba(23, 32, 51, 0.25)' },
  detailHeader: { display: 'flex', justifyContent: 'space-between', gap: '20px', padding: '24px 28px', borderBottom: '1px solid #e8edf5' },
  detailTask: { display: 'inline-block', padding: '4px 9px', color: '#2563eb', background: '#eff4ff', borderRadius: '99px', fontSize: '12px', fontWeight: '700' },
  detailTitle: { margin: '10px 0 4px', color: '#172033', fontSize: '22px' },
  closeBtn: { width: '32px', height: '32px', color: '#526078', background: '#f6f8fc', border: 'none', borderRadius: '50%', fontSize: '22px', lineHeight: 1, cursor: 'pointer' },
  detailContent: { display: 'grid', gap: '18px', padding: '24px 28px 30px' },
  detailSection: { padding: '16px', background: '#fbfcfe', border: '1px solid #e8edf5', borderRadius: '10px' },
  detailSectionTitle: { margin: '0 0 10px', color: '#172033', fontSize: '15px' },
  essayText: { margin: 0, whiteSpace: 'pre-wrap', color: '#43516a', lineHeight: 1.65 },
  detailScoreGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '10px' },
  detailMetrics: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '6px 20px', margin: '0 0 14px', paddingLeft: '18px', color: '#43516a', fontSize: '13px' },
  feedbackText: { margin: 0, whiteSpace: 'pre-line', color: '#43516a', lineHeight: 1.6 },
  leftPane: { flex: 1, background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' },
  rightPane: { flex: 1, background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column' },
  sectionTitle: { fontSize: '20px', fontWeight: '700', color: '#23272f', marginBottom: '20px', borderBottom: '2px solid #f6f8fa', paddingBottom: '10px' },
  subTitle: { fontSize: '16px', fontWeight: '600', color: '#23272f', marginTop: '20px', marginBottom: '10px' },
  inputGroup: { marginBottom: '16px' },
  label: { display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#23272f' },
  radioGroup: { display: 'flex', gap: '20px', marginTop: '5px' },
  radioLabel: { fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' },
  input: { width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #e1e4e8', fontSize: '14px', boxSizing: 'border-box', lineHeight: '1.5' },
  submitBtn: { width: '100%', padding: '14px', background: '#087ea4', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', marginTop: '10px' },
  errorText: { color: 'red', marginTop: '15px', fontSize: '14px' },
  emptyState: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#57606a', textAlign: 'center', padding: '40px', border: '2px dashed #e1e4e8', borderRadius: '8px' },
  resultCard: { textAlign: 'left' },
  scoreHeader: { display: 'flex', alignItems: 'center', gap: '20px', background: '#f0f7f9', padding: '20px', borderRadius: '8px', border: '1px solid #dbecf1' },
  finalBadge: { display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#087ea4', color: '#fff', padding: '10px 20px', borderRadius: '8px' },
  badgeLabel: { fontSize: '10px', fontWeight: '700', opacity: 0.8 },
  badgeValue: { fontSize: '32px', fontWeight: '800' },
  subScores: { fontSize: '14px', color: '#23272f', lineHeight: '1.8' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  gridItem: { padding: '12px', background: '#f6f8fa', borderRadius: '6px', fontSize: '13px', border: '1px solid #e1e4e8' },
  feedbackBox: { padding: '15px', background: '#fff8f2', border: '1px solid #ffe3cb', borderRadius: '8px', fontSize: '14px', color: '#23272f', lineHeight: '1.6' },
  divider: { height: '1px', background: '#ffe3cb', margin: '12px 0' },
  spinner: { width: '40px', height: '40px', border: '4px solid #f3f3f3', borderTop: '4px solid #087ea4', borderRadius: '50%', animation: 'spin 1s linear infinite' }
};

// Dam bao hieu ung xoay spinner hoat dong bang cach chen tag style nho
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`;
  document.head.appendChild(style);
}
