import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword, GoogleAuthProvider, OAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import googleLogo from '../assets/google-logo.png';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Sign in with Email and Password
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Check if the user has verified their email
      const userDoc = await getDoc(doc(db, "users", user.uid));
      
      if (userDoc.exists() && userDoc.data().verified === false) {
        setLoading(false);
        // If the user has not verified their email, navigate to the VerifyOTP page with email and uid
        navigate('/verify-otp', { state: { email: user.email, uid: user.uid } });
        return;
      }

      setLoading(false);
      navigate(userDoc.exists() && userDoc.data().role === 'admin' ? '/admin' : '/dashboard');

    } catch (err) {
      setLoading(false);
      if (err.code === 'auth/invalid-credential') setError('Email or password is not correct.');
      else setError(err.message);
    }
  };

  // Sign in with Google
  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const userCredential = await signInWithPopup(auth, provider);
      const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));
      navigate(userDoc.exists() && userDoc.data().role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) { setError(err.message); }
  };

  // Sign in with Apple
  const handleAppleSignIn = async () => {
    const provider = new OAuthProvider('apple.com');
    try {
      await signInWithPopup(auth, provider);
      navigate('/dashboard');
    } catch (err) { setError(err.message); }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>Login to IELTS Engine</h2>
        <p style={styles.subtitle}>Welcome back to your IELTS Engine</p>
        
        <div style={styles.socialGroup}>
          <button onClick={handleGoogleSignIn} style={styles.socialButton}>
            <img src={googleLogo} alt="Google" style={styles.socialIcon} />
            Login with Google
          </button>
          {/* <button onClick={handleAppleSignIn} style={styles.socialButton}>
            <img src="https://wikimedia.org" alt="Apple" style={styles.socialIcon} />
            Login with Apple
          </button> */}
        </div>

        <div style={styles.divider}>
          <span style={styles.dividerText}>or use email</span>
        </div>

        <form style={styles.form} onSubmit={handleLogin}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email</label>
            <input type="email" placeholder="example@gmail.com" style={styles.input} value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input type="password" placeholder="••••••••" style={styles.input} value={password} onChange={e => setPassword(e.target.value)} required />
            <div style={{ textAlign: 'right', marginTop: '8px', fontSize: '14px' }}>
              <Link to="/forgot-password" style={styles.link}>Forgot password?</Link>
            </div>
          </div>
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {error && <p style={{ color: 'red', fontSize: '14px', marginTop: '10px' }}>{error}</p>}

        <p style={styles.footerText}>
          Don't have an account? <Link to="/signup" style={styles.link}>Sign up now</Link>
        </p>
        <p style={{ marginTop: '15px' }}><Link to="/" style={styles.link}>← Back to home</Link></p>
      </div>
    </div>
  );
}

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
