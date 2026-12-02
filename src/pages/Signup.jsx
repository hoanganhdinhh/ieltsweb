import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword, GoogleAuthProvider, OAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import axios from 'axios';
import googleLogo from '../assets/google-logo.png';

export default function SignUp() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Sign up with email and password, then send OTP to email
  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // Create user with email and password using Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Generate a 6-digit OTP code
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

      // Save user info to Firestore and create OTP verification record
      await setDoc(doc(db, "users", user.uid), {
        fullName: fullName,
        email: email,
        verified: false, // Email is not verified yet
        plan: "free",
        createdAt: Date.now()
      });

      await setDoc(doc(db, "otp_verifications", user.uid), {
        email: email,
        otp: otpCode,
        expiresAt: Date.now() + 5 * 60 * 1000 // 5 minutes expiration
      });

      // Send OTP to user's email via backend API (Node.js/Express)
      const apiUrl = import.meta.env.VITE_API_URL || 'https://mail.hoanganh.cloud';
      await axios.post(`${apiUrl}/api/send-otp`, { email, otp: otpCode });

      // Navigate to VerifyOTP page with email and uid
      setLoading(false);
      navigate('/verify-otp', { state: { email, uid: user.uid } });

    } catch (err) {
      setLoading(false);
      if (err.code === 'auth/email-already-in-use') setError('Email already in use.');
      else if (err.code === 'auth/weak-password') setError('Password must be at least 8 characters.');
      else setError(err.message);
    }
  };

  // Sign in with Google, then save user info to Firestore and navigate to dashboard
  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      // Save user info to Firestore (if not already exists)
      await setDoc(doc(db, "users", result.user.uid), {
        fullName: result.user.displayName,
        email: result.user.email,
        verified: true,
        plan: "free",
        createdAt: Date.now()
      }, { merge: true });
      
      navigate('/dashboard'); // Navigate to dashboard after successful Google sign-in
    } catch (err) {
      setError(err.message);
    }
  };

  // Sign in with Apple (not require OTP)
  const handleAppleSignIn = async () => {
    const provider = new OAuthProvider('apple.com');
    try {
      const result = await signInWithPopup(auth, provider);
      await setDoc(doc(db, "users", result.user.uid), {
        fullName: result.user.displayName || "Apple User",
        email: result.user.email,
        verified: true,
        plan: "free",
        createdAt: Date.now()
      }, { merge: true });

      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>Sign up for IELTS Engine</h2>
        <p style={styles.subtitle}>Create an account to use IELTS Engine</p>
        
        {/* Social login buttons */}
        <div style={styles.socialGroup}>
          <button onClick={handleGoogleSignIn} style={styles.socialButton}>
            <img src={googleLogo} alt="Google" style={styles.socialIcon} />
            Continue with Google
          </button>
          {/* <button onClick={handleAppleSignIn} style={styles.socialButton}>
            <img src="https://wikimedia.org" alt="Apple" style={styles.socialIcon} />
            Continue with Apple
          </button> */}
        </div>

        <div style={styles.divider}>
          <span style={styles.dividerText}>or use email</span>
        </div>

        <form style={styles.form} onSubmit={handleSignUp}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Full Name</label>
            <input type="text" placeholder="Alan" style={styles.input} value={fullName} onChange={e => setFullName(e.target.value)} required />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email</label>
            <input type="email" placeholder="example@gmail.com" style={styles.input} value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input type="password" placeholder="••••••••" style={styles.input} value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Processing...' : 'Sign up'}
          </button>
        </form>

        {error && <p style={{ color: 'red', fontSize: '14px', marginTop: '10px' }}>{error}</p>}

        <p style={styles.footerText}>
          Already have an account? <Link to="/login" style={styles.link}>Login</Link>
        </p>
        <p style={{ marginTop: '15px' }}><Link to="/" style={styles.link}>← Back to home</Link></p>
      </div>
    </div>
  );
}

// Styles for the SignUp component
const styles = {
  wrapper: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#f6f8fa', fontFamily: '-apple-system, system-ui, sans-serif', padding: '20px 0' },
  card: { background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', width: '100%', maxWidth: '400px', textAlign: 'center' },
  title: { fontSize: '24px', fontWeight: '700', color: '#23272f', marginBottom: '8px' },
  subtitle: { color: '#57606a', fontSize: '14px', marginBottom: '24px' },
  socialGroup: { display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' },
  socialButton: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', width: '100%', padding: '10px', border: '1px solid #e1e4e8', borderRadius: '24px', background: '#fff', fontSize: '14px', fontWeight: '500', cursor: 'pointer', color: '#23272f' },
  socialIcon: { width: '18px', height: '18px' },
  divider: { display: 'flex', alignItems: 'center', textAlign: 'center', color: '#8c95a0', fontSize: '12px', margin: '20px 0' },
  dividerText: { width: '100%' },
  form: { textAlign: 'left' },
  inputGroup: { marginBottom: '16px' },
  label: { display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#23272f' },
  input: { width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e1e4e8', fontSize: '14px', boxSizing: 'border-box' },
  button: { width: '100%', padding: '12px', background: '#087ea4', color: '#fff', border: 'none', borderRadius: '24px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', marginTop: '10px' },
  footerText: { marginTop: '20px', fontSize: '14px', color: '#57606a' },
  link: { color: '#087ea4', textDecoration: 'none', fontWeight: '500' }
};
