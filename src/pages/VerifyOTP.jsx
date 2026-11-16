import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

export default function VerifyOTP() {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const { email, uid } = location.state || {};

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!uid) {
      setError("Missing session data. Please register again.");
      return;
    }

    setError('');
    setLoading(true);

    try {
      const docRef = doc(db, "otp_verifications", uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();

        if (Date.now() > data.expiresAt) {
          setError("OTP code has expired. Please request a new one.");
          setLoading(false);
          return;
        }

        if (data.otp === otp) {
          // 1. update status verified trong bang users bar true
          await updateDoc(doc(db, "users", uid), { verified: true });
          
          setLoading(false);
          alert("Email verified successfully! You can login now.");
          navigate('/login');
        } else {
          setLoading(false);
          setError("Incorrect OTP code.");
        }
      } else {
        setLoading(false);
        setError("No verification record found.");
      }
    } catch (err) {
      setLoading(false);
      setError(err.message);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>Security Verification</h2>
        <p style={styles.subtitle}>We've sent a 6-digit OTP code to <br /><b>{email || 'your email'}</b></p>
        
        <form style={styles.form} onSubmit={handleVerify}>
          <div style={styles.inputGroup}>
            <input 
              type="text" 
              maxLength="6" 
              placeholder="••••••" 
              value={otp} 
              onChange={e => setOtp(e.target.value)}
              style={styles.otpInput} 
              required 
            />
          </div>
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Verifying...' : 'Verify Email'}
          </button>
        </form>

        {error && <p style={{ color: 'red', fontSize: '14px', marginTop: '15px' }}>{error}</p>}
        
        <p style={styles.footerText}>
          Didn't receive code? <span style={{ ...styles.link, cursor: 'pointer' }} onClick={() => alert('OTP Resent!')}>Resend code</span>
        </p>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f6f8fa', fontFamily: '-apple-system, system-ui, sans-serif' },
  card: { background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', width: '100%', maxWidth: '400px', textAlign: 'center' },
  title: { fontSize: '24px', fontWeight: '700', color: '#23272f', marginBottom: '8px' },
  subtitle: { color: '#57606a', fontSize: '14px', marginBottom: '30px', lineHeight: '1.5' },
  form: { textAlign: 'center' },
  inputGroup: { marginBottom: '20px' },
  otpInput: { width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #e1e4e8', fontSize: '24px', letterSpacing: '8px', textAlign: 'center', fontWeight: '600', boxSizing: 'border-box' },
  button: { width: '100%', padding: '12px', background: '#087ea4', color: '#fff', border: 'none', borderRadius: '24px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' },
  footerText: { marginTop: '25px', fontSize: '14px', color: '#57606a' },
  link: { color: '#087ea4', textDecoration: 'none', fontWeight: '500' }
};
