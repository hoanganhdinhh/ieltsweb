// import React, { useState } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { db } from '../firebase';
// import { doc, getDoc, updateDoc } from 'firebase/firestore';

// export default function VerifyOTP() {
//   const [otp, setOtp] = useState('');
//   const [error, setError] = useState('');
//   const location = useLocation();
//   const navigate = useNavigate();
  
//   // Lay information email va uid tu trang Signup chuyen qua
//   const { email, uid } = location.state || {};

//   const handleVerify = async (e) => {
//     e.preventDefault();
//     if (!uid) {
//       setError("Thieu information xac thuc. please please sign up lai.");
//       return;
//     }

//     try {
//       // 1. Doc ma OTP da save trong Firestore cua User nay
//       const docRef = doc(db, "otp_verifications", uid);
//       const docSnap = await getDoc(docRef);

//       if (docSnap.exists()) {
//         const data = docSnap.data();

//         // 2. check view OTP co het han not yet
//         if (Date.now() > data.expiresAt) {
//           setError("Ma OTP da het han. please please request send lai ma.");
//           return;
//         }

//         // 3. check tinh correct cua OTP
//         if (data.otp === otp) {
//           // Xac thuc successful: update status trong database
//           await updateDoc(docRef, { verified: true });
          
//           alert("Xac thuc email successful! you co the sign in.");
//           navigate('/login'); // Chuyen sang trang sign in
//         } else {
//           setError("Ma OTP not correct.");
//         }
//       } else {
//         setError("not tim thay data request xac thuc.");
//       }
//     } catch (err) {
//       setError("Co error xay ra: " + err.message);
//     }
//   };

//   return (
//     <div style={{ maxWidth: '400px', margin: '50px auto', textAlign: 'center' }}>
//       <h2>Xac thuc account</h2>
//       <p>enter ma OTP 6 so da duoc send den: <b>{email}</b></p>
      
//       <form onSubmit={handleVerify}>
//         <input 
//           type="text" 
//           maxLength="6" 
//           placeholder="Ma OTP" 
//           value={otp} 
//           onChange={e => setOtp(e.target.value)}
//           style={{ padding: '10px', fontSize: '18px', letterSpacing: '4px', textAlign: 'center', width: '80%' }}
//           required 
//         />
//         <br /><br />
//         <button type="submit" style={{ padding: '10px 20px', background: 'green', color: '#fff', border: 'none' }}>
//           Xac receive
//         </button>
//       </form>
//       {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
//     </div>
//   );
// }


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
          Didn't receive coded <span style={{ ...styles.link, cursor: 'pointer' }} onClick={() => alert('OTP Resent!')}>Resend code</span>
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
