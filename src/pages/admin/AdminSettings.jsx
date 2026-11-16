import { useState } from 'react';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword, updateProfile } from 'firebase/auth';
import { IconCheck, IconKey, IconMail, IconShield, IconUser } from '@tabler/icons-react';
import { auth, db } from '../../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import './AdminSettings.css';

const firebaseErrorMessages = {
  'auth/wrong-password': 'Password is incorrect.',
  'auth/invalid-credential': 'Password is incorrect.',
  'auth/weak-password': 'Password must be at least 6 characters long.',
  'auth/requires-recent-login': 'Your session has expired. Please sign in again.',
};

export default function AdminSettings() {
  const user = auth.currentUser;
  const [name, setName] = useState(user?.displayName || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingName(true);
    setError('');
    setNotice('');
    try {
      await updateProfile(user, { displayName: name.trim() });
      await updateDoc(doc(db, 'users', user.uid), { fullName: name.trim() });
      setNotice('Information updated successfully.');
    } catch (saveError) {
      console.error('Update profile error:', saveError);
      setError('An error occurred while updating the profile.');
    } finally {
      setSavingName(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setNotice('Password changed successfully.');
    } catch (passwordError) {
      console.error('Update password error:', passwordError);
      setError(firebaseErrorMessages[passwordError.code] || 'An error occurred while changing the password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="admin-settings">
      <div className="admin-settings__intro"><h2>Admin settings</h2><p>Manage your account information and security settings.</p></div>
      {error && <p className="admin-settings__message admin-settings__message--error">{error}</p>}
      {notice && <p className="admin-settings__message admin-settings__message--success"><IconCheck size={16} />{notice}</p>}
      <div className="admin-settings__grid">
        <section className="admin-settings__card">
          <div className="admin-settings__heading"><div className="admin-settings__icon admin-settings__icon--blue"><IconUser size={19} /></div><div><h3>Account information</h3><p>Information display in the admin portal.</p></div></div>
          <form onSubmit={saveProfile}>
            <label>Fullname<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Administrator" /></label>
            <label>Email<input value={user?.email || ''} disabled /><small><IconMail size={13} /> Email is managed by Firebase Authentication</small></label>
            <button className="admin-primary-button" type="submit" disabled={savingName}>{savingName ? 'currently save...' : 'Save information'}</button>
          </form>
        </section>
        <section className="admin-settings__card">
          <div className="admin-settings__heading"><div className="admin-settings__icon admin-settings__icon--amber"><IconKey size={19} /></div><div><h3>Change password</h3><p>Verify your current password before changing it.</p></div></div>
          <form onSubmit={changePassword}>
            <label>Current password<input type="password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
            <label>New password<input type="password" required minLength={6} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
            <label>Comfirm password<input type="password" required minLength={6} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>
            <button className="admin-primary-button" type="submit" disabled={savingPassword}>{savingPassword ? 'currently update...' : 'Change password'}</button>
          </form>
        </section>
      </div>
      <section className="admin-settings__security"><IconShield size={20} /><div><strong>Permission</strong><p>Account has <b>Administrator</b> privileges. Do not share your password with others.</p></div></section>
    </div>
  );
}
