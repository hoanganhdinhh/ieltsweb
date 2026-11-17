import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();

  // Gia lap data tien trinh learn cua User (Thuc te se plan tu Firebase/API)
  const stats = {
    writingLessons: 12,
    speakingMinutes: 45,
    overallBand: "6.5 Target"
  };

  return (
    <div style={styles.container}>
      {/* Khoi chao mung */}
      <div style={styles.welcomeSection}>
        <h1 style={styles.title}>Welcome back!</h1>
        <p style={styles.subtitle}>Today, which skill would you like to practice to break through your IELTS band scored</p>
      </div>

      {/* Khoi thong ke nhanh tien trinh */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <span style={{ fontSize: '24px' }}>✍</span>
          <div>
            <h3 style={styles.statValue}>{stats.writingLessons} Essays</h3>
            <p style={styles.statLabel}>Writing Lessons</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <span style={{ fontSize: '24px' }}>🗣</span>
          <div>
            <h3 style={styles.statValue}>{stats.speakingMinutes} minutes</h3>
            <p style={styles.statLabel}>Speaking Practice Time</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <span style={{ fontSize: '24px' }}>🎯</span>
          <div>
            <h3 style={styles.statValue}>{stats.overallBand}</h3>
            <p style={styles.statLabel}>Overall Band Score</p>
          </div>
        </div>
      </div>

      {/* Khoi area learn tap chinh */}
      <h2 style={styles.sectionTitle}>Main Study Area</h2>
      <div style={styles.cardGrid}>
        
        {/* The IELTS Writing */}
        <div style={styles.card} onClick={() => navigate('/writing')}>
          <div style={{ ...styles.iconCircle, backgroundColor: '#eff6ff' }}>
            <span style={{ fontSize: '28px' }}>✍</span>
          </div>
          <h3 style={styles.cardTitle}>IELTS Writing</h3>
          <p style={styles.cardDesc}>Practice writing Task 1 and Task 2. AI will grade your essays and point out grammar and vocabulary errors in real-time.</p>
          <button style={{ ...styles.cardBtn, backgroundColor: '#087ea4' }}>Start Writing →</button>
        </div>

        {/* The IELTS Speaking */}
        <div style={styles.card} onClick={() => navigate('/speaking')}>
          <div style={{ ...styles.iconCircle, backgroundColor: '#f0fdf4' }}>
            <span style={{ fontSize: '28px' }}>🗣</span>
          </div>
          <h3 style={styles.cardTitle}>IELTS Speaking</h3>
          <p style={styles.cardDesc}>Practice speaking in real exam scenarios. Record your voice to have it analyzed by AI for pronunciation and fluency.</p>
          <button style={{ ...styles.cardBtn, backgroundColor: '#22c55e' }}>Start Speaking →</button>
        </div>

      </div>
    </div>
  );
}

// Inline Styles giup you chay duoc ngay ma not can question hinh add file CSS
const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px 24px',
    fontFamily: '-apple-system, system-ui, sans-serif',
    backgroundColor: '#fff',
    minHeight: '80vh'
  },
  welcomeSection: {
    marginBottom: '32px'
  },
  title: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1f2937',
    margin: '0 0 8px 0'
  },
  subtitle: {
    fontSize: '16px',
    color: '#6b7280',
    margin: 0
  },
  statsGrid: {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap',
    marginBottom: '40px'
  },
  statCard: {
    flex: '1 1 250px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '20px',
    background: '#f9fafb',
    border: '1px solid #f3f4f6',
    borderRadius: '12px'
  },
  statValue: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#111827',
    margin: 0
  },
  statLabel: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '4px 0 0 0'
  },
  sectionTitle: {
    fontSize: '22px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '20px'
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '24px'
  },
  card: {
    background: '#fff',
    border: '1px solid #e5e7eb',
    borderRadius: '16px',
    padding: '32px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start'
  },
  iconCircle: {
    width: '60px',
    height: '60px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px'
  },
  cardTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#111827',
    margin: '0 0 12px 0'
  },
  cardDesc: {
    fontSize: '15px',
    color: '#4b5563',
    lineHeight: '1.6',
    margin: '0 0 24px 0',
    flexGrow: 1
  },
  cardBtn: {
    color: '#fff',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '24px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'opacity 0.2s'
  }
};



