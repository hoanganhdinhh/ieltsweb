import { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordResetEmail } from 'firebase/auth';
import { IconArrowLeft, IconCheck, IconMail } from '@tabler/icons-react';
import { auth } from '../firebase';
import './ForgotPassword.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSent(false);
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch (sendError) {
      console.error('Error sending password reset email:', sendError);
      const messages = {
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/user-not-found': 'No account was found with this email address.',
        'auth/too-many-requests': 'Too many requests. Please wait a moment and try again.',
        'auth/operation-not-allowed': 'Password reset is not enabled for this Firebase project.',
      };
      setError(messages[sendError.code] || 'Unable to send a password reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="forgot-page">
      <section className="forgot-content">
        <div className="forgot-card">
          <Link className="forgot-back" to="/login"><IconArrowLeft size={17} /> Back to login</Link>

          <h2>{sent ? 'Check your inbox' : 'Forgot your password?'}</h2>
          <p className="forgot-card__description">
            {sent
              ? 'If an account exists for this address, you’ll receive a secure link to reset your password.'
              : 'Enter the email linked to your account and we’ll send you a reset link.'}
          </p>

          {sent && (
            <div className="forgot-message forgot-message--success" role="status">
              <IconCheck size={18} />
              <span>Check your inbox and spam folder for the password reset email.</span>
            </div>
          )}
          {error && <div className="forgot-message forgot-message--error" role="alert">{error}</div>}

          <form className="forgot-form" onSubmit={handleSubmit}>
            <label htmlFor="reset-email">Email address</label>
            <div className="forgot-form__input-wrap">
              <IconMail size={19} />
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? <><span className="forgot-spinner" /> Sending link...</> : sent ? 'Send another reset link' : 'Send reset link'}
            </button>
          </form>

          <p className="forgot-card__help">Need help? Contact our support team.</p>
        </div>
        <footer className="forgot-footer">IELTS Engine <span>·</span> Keep learning, keep growing</footer>
      </section>
    </main>
  );
}
