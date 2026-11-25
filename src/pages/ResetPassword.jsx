import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import { auth } from '../firebase';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const actionCode = searchParams.get('oobCode');
  const mode = searchParams.get('mode');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [checkingCode, setCheckingCode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let active = true;

    const validateActionCode = async () => {
      if (mode !== 'resetPassword' || !actionCode) {
        setError('Open the password reset link from your email to continue.');
        setCheckingCode(false);
        return;
      }

      try {
        const accountEmail = await verifyPasswordResetCode(auth, actionCode);
        if (active) setEmail(accountEmail);
      } catch (verificationError) {
        console.error('Error validating password reset link:', verificationError);
        if (active) {
          setError(
            verificationError.code === 'auth/expired-action-code' ||
              verificationError.code === 'auth/invalid-action-code'
              ? 'This reset link has expired or was already used. Request a new one.'
              : 'Unable to validate this reset link. Request a new one.'
          );
        }
      } finally {
        if (active) setCheckingCode(false);
      }
    };

    validateActionCode();
    return () => {
      active = false;
    };
  }, [actionCode, mode]);

  const handleReset = async (event) => {
    event.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Confirm password does not match.');
      return;
    }
    if (!actionCode) {
      setError('This reset link is invalid. Request a new one.');
      return;
    }

    setLoading(true);
    try {
      await confirmPasswordReset(auth, actionCode, password);
      setCompleted(true);
      setPassword('');
      setConfirmPassword('');
    } catch (resetError) {
      console.error('Error resetting password:', resetError);
      const messages = {
        'auth/expired-action-code': 'This reset link has expired. Request a new one.',
        'auth/invalid-action-code': 'This reset link is invalid or was already used.',
        'auth/weak-password': 'Choose a password with at least 6 characters.',
      };
      setError(messages[resetError.code] || 'Unable to reset your password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleReset} style={styles.card}>
        <h2 style={styles.title}>Reset password</h2>
        <p style={styles.subText}>
          {email ? <>Set a new password for <strong>{email}</strong>.</> : 'Use the reset link sent to your email.'}
        </p>

        {checkingCode ? (
          <p style={styles.info} role="status">Validating reset link...</p>
        ) : completed ? (
          <>
            <p style={styles.success} role="status">Password reset successfully. You can now sign in with your new password.</p>
            <Link to="/login" style={styles.buttonLink}>Go to login</Link>
          </>
        ) : !email ? (
          <>
            <p style={styles.error} role="alert">{error}</p>
            <Link to="/forgot-password" style={styles.buttonLink}>Request a reset link</Link>
          </>
        ) : (
          <>
            {error && <p style={styles.error} role="alert">{error}</p>}
            <label htmlFor="new-password" style={styles.label}>New password</label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              style={styles.input}
              minLength={6}
              required
            />
            <label htmlFor="confirm-password" style={styles.label}>Confirm new password</label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="Enter the new password again"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              style={styles.input}
              minLength={6}
              required
            />
            <button type="submit" disabled={loading} style={styles.button}>
              {loading ? 'Resetting...' : 'Reset password'}
            </button>
          </>
        )}
      </form>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f5f5f5', padding: '20px' },
  card: { display: 'flex', flexDirection: 'column', background: '#fff', padding: '32px', borderRadius: '8px', width: '100%', maxWidth: '400px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' },
  title: { margin: '0 0 8px', color: '#23272f' },
  subText: { color: '#666', fontSize: '14px', lineHeight: 1.5, margin: '0 0 20px' },
  label: { marginBottom: '6px', color: '#23272f', fontSize: '14px', fontWeight: 600 },
  input: { width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' },
  button: { width: '100%', padding: '10px', background: '#1677ff', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 },
  buttonLink: { display: 'block', width: '100%', padding: '10px', boxSizing: 'border-box', background: '#1677ff', color: '#fff', borderRadius: '6px', textAlign: 'center', textDecoration: 'none', fontWeight: 600 },
  error: { color: '#b91c1c', background: '#fef2f2', padding: '10px', borderRadius: '6px', fontSize: '13px', lineHeight: 1.5 },
  info: { color: '#475569', fontSize: '14px' },
  success: { color: '#166534', background: '#f0fdf4', padding: '10px', borderRadius: '6px', fontSize: '13px', lineHeight: 1.5 },
};
