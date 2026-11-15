// import React from 'react';
// import { Link } from 'react-router-dom';

// export default function SignUp() {
//   return (
//     <div style={styles.wrapper}>
//       <div style={styles.card}>
//         <h2 style={styles.title}>Sign up for IELTS Scoring</h2>
//         <p style={styles.subtitle}>Create an account to start scoring your essays with AI</p>
        
//         <form style={styles.form} onSubmit={(e) => e.preventDefault()}>
//           <div style={styles.inputGroup}>
//             <label style={styles.label}>Full Name</label>
//             <input type="text" placeholder="Alan" style={styles.input} />
//           </div>
//           <div style={styles.inputGroup}>
//             <label style={styles.label}>Email</label>
//             <input type="email" placeholder="example@gmail.com" style={styles.input} />
//           </div>
//           <div style={styles.inputGroup}>
//             <label style={styles.label}>Password</label>
//             <input type="password" placeholder="••••••••" style={styles.input} />
//           </div>
//           <button type="submit" style={styles.button}>Sign up</button>
//         </form>

//         <p style={styles.footerText}>
//           Don't have an accountd <Link to="/login" style={styles.link}>Login</Link>
//         </p>
//         <p style={{marginTop: '15px'}}><Link to="/" style={styles.link}>← Back to home</Link></p>
//       </div>
//     </div>
//   );
// }

// const styles = {
//   wrapper: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f6f8fa', fontFamily: '-apple-system, system-ui, sans-serif' },
//   card: { background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', width: '100%', maxWidth: '400px', textAlign: 'center' },
//   title: { fontSize: '24px', fontWeight: '700', color: '#23272f', marginBottom: '8px' },
//   subtitle: { color: '#57606a', fontSize: '14px', marginBottom: '24px' },
//   form: { textAlign: 'left' },
//   inputGroup: { marginBottom: '16px' },
//   label: { display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#23272f' },
//   input: { width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e1e4e8', fontSize: '14px' },
//   button: { width: '100%', padding: '12px', background: '#087ea4', color: '#fff', border: 'none', borderRadius: '24px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', marginTop: '10px' },
//   footerText: { marginTop: '20px', fontSize: '14px', color: '#57606a' },
//   link: { color: '#087ea4', textDecoration: 'none', fontWeight: '500' }
// };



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

  // sign up bang Email + Password (Can OTP)
  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // 1. create account Firebase Auth
      const userCredential = await createUserWithEmailAndPasswor(auth, email, password);
      const user = userCredential.user;

      // 2. create ma OTP random 6 so
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

      // 3. save information OTP va information user vao Firestore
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

      // 4. send OTP qua backend Mailjet (API secret not duoc dua vao frontend)
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      await axios.post(`${apiUrl}/api/send-otp`, { email, otp: otpCode });

      // 5. Chuyen sang screen enter OTP
      setLoading(false);
      navigate('/verify-otp', { state: { email, uid: user.uid } });

    } catch (err) {
      setLoading(false);
      if (err.code === 'auth/email-already-in-use') setError('Email nay da duoc su correct.');
      else if (err.code === 'auth/weak-password') setError('password toi thieu phai tu 6 ky tu.');
      else setError(err.message);
    }
  };

  // sign in nhanh bang Google (not can OTP)
  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      // save information user truc continue voi verified = true
      await setDoc(doc(db, "users", result.user.uid), {
        fullName: result.user.displayName,
        email: result.user.email,
        verified: true,
        plan: "free",
        createdAt: Date.now()
      }, { merge: true });
      
      navigate('/dashboard'); // successful chuyen thang ve trang chu/dashboard
    } catch (err) {
      setError(err.message);
    }
  };

  // sign in nhanh bang Apple (not can OTP)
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
        
        {/* Nut sign in ben thu ba */}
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
            <input type="password" placeholder="••••••••" style={styles.input} value={password} onChange={e => setPasswor(e.target.value)} required />
          </div>
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Processing...' : 'Sign up'}
          </button>
        </form>

        {error && <p style={{ color: 'red', fontSize: '14px', marginTop: '10px' }}>{error}</p>}

        <p style={styles.footerText}>
          Already have an accountd <Link to="/login" style={styles.link}>Login</Link>
        </p>
        <p style={{ marginTop: '15px' }}><Link to="/" style={styles.link}>← Back to home</Link></p>
      </div>
    </div>
  );
}

// Giu nguyen Style your va bo sung add Social Style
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
