// src/pages/Settings.jsx
import React, { useState, useEffect } from 'react';
import { auth, db, storage } from '../../firebase';
import { updateProfile, updatePassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { useAuth } from '../../context/AuthContext';

export default function Settings() {
  const currentUser = auth.currentUser;
  const { refreshUser } = useAuth();

  // States quan ly information ca receive
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarURL, setAvatarURL] = useState('');
  const [avatarStoragePath, setAvatarStoragePath] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  
  // States quan ly doi password
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // States quan ly status UI
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Tu dong do data user hien load tu Firebase vao form khi vao trang
  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.displayName || '');
      setEmail(currentUser.email || '');
      getDoc(doc(db, 'users', currentUser.uid)).then((snapshot) => {
        const data = snapshot.exists() ? snapshot.data() : {};
        setAvatarURL(data.avatarURL || '');
        setAvatarStoragePath(data.avatarStoragePath || '');
      }).catch((error) => {
        console.error('not the load information avatar:', error);
      });
    }
  }, [currentUser]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(avatarURL);
      return undefined;
    }

    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile, avatarURL]);

  // Ham display thong bao nhanh
  const showAlert = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 4000);
  };

  // 1. Xu ly update Ho so (Ten & Anh)
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    setProfileLoading(true);
    try {
      await updateProfile(currentUser, {
        displayName: displayName.trim()
      });
      let nextAvatarURL = avatarURL;
      let nextStoragePath = avatarStoragePath;
      if (avatarFile) {
        nextStoragePath = `avatars/${currentUser.uid}/${Date.now()}-${avatarFile.name}`;
        const avatarRef = ref(storage, nextStoragePath);
        await uploadBytes(avatarRef, avatarFile, { contentType: avatarFile.type });
        nextAvatarURL = await getDownloadURL(avatarRef);
      }
      await setDoc(doc(db, 'users', currentUser.uid), {
        fullName: displayName.trim(),
        avatarURL: nextAvatarURL || null,
        avatarStoragePath: nextStoragePath || null
      }, { merge: true });

      if (avatarFile && avatarStoragePath && avatarStoragePath !== nextStoragePath) {
        await deleteObject(ref(storage, avatarStoragePath)).catch((error) => {
          if (error.code !== 'storage/object-not-found') {
            console.warn('not the delete avatar cu:', error);
          }
        });
      }
      setAvatarURL(nextAvatarURL);
      setAvatarStoragePath(nextStoragePath);
      setAvatarFile(null);
      await refreshUser();
      showAlert('Profile updated successfully!', 'success');
    } catch (error) {
      showAlert(error.message || 'not the save information ho so.', 'error');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showAlert('Please select an image file.', 'error');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showAlert('File size exceeds 5MB limit.', 'error');
      e.target.value = '';
      return;
    }
    setAvatarFile(file);
  };

  const handleRemoveAvatar = async () => {
    if (!currentUser) return;
    setProfileLoading(true);
    try {
      if (avatarStoragePath) {
        await deleteObject(ref(storage, avatarStoragePath)).catch((error) => {
          if (error.code !== 'storage/object-not-found') throw error;
        });
      }
      await setDoc(doc(db, 'users', currentUser.uid), {
        avatarURL: null,
        avatarStoragePath: null
      }, { merge: true });
      setAvatarFile(null);
      setAvatarPreview('');
      setAvatarURL('');
      setAvatarStoragePath('');
      await refreshUser();
      showAlert('Deleted avatar successfully.', 'success');
    } catch (error) {
      showAlert(error.message, 'error');
    } finally {
      setProfileLoading(false);
    }
  };

  // Xu ly doi password bao mat
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    if (newPassword !== confirmPassword) {
      showAlert('New passwords do not match!', 'error');
      return;
    }

    if (newPassword.length < 8) {
      showAlert('New password must be at least 8 characters please!', 'error');
      return;
    }

    setPasswordLoading(true);
    try {
      await updatePassword(currentUser, newPassword);
      showAlert('Password updated successfully!', 'success');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      // Firebase request sign in lai gan day (Recent Login) neu doi password nhay cam
      if (error.code === 'auth/requires-recent-login') {
        showAlert('Please sign out and sign in again to proceed.', 'error');
      } else {
        showAlert(error.message, 'error');
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Account Settings</h1>
        <p style={styles.subtitle}>Manage your personal profile and security settings for your account.</p>
      </div>

      {/* display thong bao neu co */}
      {message.text && (
        <div style={{
          ...styles.alert,
          backgroundColor: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
          color: message.type === 'success' ? '#15803d' : '#b91c1c',
          border: `1px solid ${message.type === 'success' ? '#bbf7d0' : '#fecaca'}`
        }}>
          {message.type === 'success' ? '✅ ' : '❌ '} {message.text}
        </div>
      )}

      <div style={styles.grid}>
        {/* CHINH edit information CA receive */}
        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>Personal Information</h2>
          <form onSubmit={handleUpdateProfile}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Email Address</label>
              <input type="email" value={email} disabled style={{ ...styles.input, backgroundColor: '#f3f4f6', color: '#6b7280', cursor: 'not-allowed' }} />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Name</label>
              <input type="text" placeholder="Enter your name..." value={displayName} onChange={(e) => setDisplayName(e.target.value)} style={styles.input} />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Avatar</label>
              <input type="file" accept="image/*" onChange={handleAvatarChange} style={styles.input} />
              <p style={styles.helperText}>Choose a JPG, PNG, or WEBP file, up to 5MB.</p>
              {avatarStoragePath && (
                <p style={styles.pathText}>Saved file path: {avatarStoragePath}</p>
              )}
                {avatarPreview && (
                  <div style={styles.avatarPreviewBox}>
                    <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Preview Avatar:</p>
                    <img src={avatarPreview} alt="Preview avatar" style={styles.previewImage} />
                    <button type="button" onClick={handleRemoveAvatar} disabled={profileLoading} style={styles.removeBtn}>
                      Remove Avatar
                    </button>
                  </div>
                )}
            </div>

            <button type="submit" disabled={profileLoading} style={styles.saveBtn}>
              {profileLoading ? ' Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* THAY DOI password BAO MAT */}
        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>Security & Password</h2>
          <form onSubmit={handleUpdatePassword}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>New password</label>
              <input type="password" placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={styles.input} required />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Comfirming new password</label>
              <input type="password" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={styles.input} required />
            </div>

            <button type="submit" disabled={passwordLoading} style={{ ...styles.saveBtn, backgroundColor: '#23272f' }}>
              {passwordLoading ? 'Updating...' : 'Change Password'}
            </button>
          </form>
          <div style={styles.noticeBox}>
            <p style={{ margin: 0, fontSize: '13px', color: '#4b5563', lineHeight: '1.5' }}>
              💡 <b>Tip:</b> You should set a password that is at least 8 characters please, combining uppercase letters, lowercase letters, and numbers to best protect your account.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Khung styles dong bo giao dien Workspace sang edit
const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px 24px',
    fontFamily: '-apple-system, system-ui, sans-serif',
    backgroundColor: '#fff',
    minHeight: '85vh'
  },
  header: {
    marginBottom: '32px'
  },
  title: {
    fontSize: '26px',
    fontWeight: '700',
    color: '#1f2937',
    margin: '0 0 8px 0'
  },
  subtitle: {
    fontSize: '15px',
    color: '#6b7280',
    margin: 0
  },
  alert: {
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '24px',
    fontSize: '14px',
    fontWeight: '500'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
    gap: '32px'
  },
  card: {
    backgroundColor: '#fff',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    padding: '28px',
    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)'
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#111827',
    marginBottom: '24px',
    paddingBottom: '10px',
    borderBottom: '1px solid #f3f4f6'
  },
  inputGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '8px',
    color: '#23272f'
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '6px',
    border: '1px solid #e1e4e8',
    fontSize: '14px',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s'
  },
  avatarPreviewBox: {
    marginTop: '12px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start'
  },
  helperText: {
    margin: '6px 0 0',
    fontSize: '12px',
    color: '#6b7280'
  },
  pathText: {
    margin: '8px 0 0',
    fontSize: '12px',
    color: '#4b5563',
    wordBreak: 'break-all'
  },
  previewImage: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid #087ea4',
    marginTop: '4px'
  },
  removeBtn: {
    marginTop: '10px',
    padding: '5px 10px',
    border: '1px solid #fecaca',
    borderRadius: '6px',
    backgroundColor: '#fff',
    color: '#b91c1c',
    cursor: 'pointer'
  },
  saveBtn: {
    width: '100%',
    padding: '12px',
    background: '#087ea4',
    color: '#fff',
    border: 'none',
    borderRadius: '24px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '8px',
    transition: 'opacity 0.2s'
  },
  noticeBox: {
    backgroundColor: '#f9fafb',
    border: '1px solid #e5e7eb',
    padding: '14px',
    borderRadius: '8px',
    marginTop: '24px'
  }
};
