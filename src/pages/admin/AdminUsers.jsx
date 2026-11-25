import { useEffect, useMemo, useState } from 'react';
import { collection, deleteDoc, doc, getDocs, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { IconCrown, IconPlus, IconRefresh, IconSearch, IconShield, IconTrash, IconUsers, IconX } from '@tabler/icons-react';
import { adminCreatorAuth, db } from '../../firebase';
import './AdminUsers.css';

const normalizeUser = (snapshot) => {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    name: data.fullName || data.name || 'Unnamed user',
    email: data.email || 'No email',
    plan: data.plan === 'premium' ? 'premium' : 'free',
    verified: data.verified === true,
    role: data.role === 'admin' ? 'admin' : 'user',
    createdAt: data.createdAt,
  };
};

const formatDate = (value) => {
  if (!value) return '—';
  const date = typeof value?.toDate === 'function' ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('vi-VN');
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ email: '', password: '', name: '' });
  const [creating, setCreating] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const snapshot = await getDocs(collection(db, 'users'));
      setUsers(snapshot.docs.map(normalizeUser));
    } catch (loadError) {
      console.error('Error loading users:', loadError);
      setError('Error loading users. Please check your Firestore permissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const updateRole = async (user, role) => {
    setError('');
    setNotice('');
    try {
      await updateDoc(doc(db, 'users', user.id), { role, roleUpdatedAt: serverTimestamp() });
      setUsers((current) => current.map((item) => item.id === user.id ? { ...item, role } : item));
      setNotice(`Successfully ${role === 'admin' ? 'upgrade' : 'revoke'} permission admin for ${user.email}.`);
    } catch (updateError) {
      console.error('Error updating user role:', updateError);
      setError('Error updating user role. Please check Firestore Rules.');
    }
  };

  const removeProfile = async (user) => {
    if (!window.confirm(`Delete Account ${user.email} on Firestore?`)) return;
    try {
      await deleteDoc(doc(db, 'users', user.id));
      setUsers((current) => current.filter((item) => item.id !== user.id));
      setNotice('Deleted user profile successfully.');
    } catch (deleteError) {
      console.error('Error deleting user profile:', deleteError);
      setError('Error deleting user profile. Please check Firestore Rules.');
    }
  };

  const createAdmin = async (event) => {
    event.preventDefault();
    setCreating(true);
    setError('');
    setNotice('');
    try {
      const credential = await createUserWithEmailAndPassword(adminCreatorAuth, newAdmin.email.trim(), newAdmin.password);
      await setDoc(doc(db, 'users', credential.user.uid), {
        email: newAdmin.email.trim(),
        fullName: newAdmin.name.trim() || 'Administrator',
        role: 'admin',
        plan: 'free',
        verified: true,
        createdAt: serverTimestamp(),
      });
      await signOut(adminCreatorAuth);
      setNewAdmin({ email: '', password: '', name: '' });
      setIsCreateOpen(false);
      setNotice('Created admin account successfully. You can now sign in with the email and password you created.');
      await loadUsers();
    } catch (createError) {
      console.error('Error creating admin account:', createError);
      const messages = {
        'auth/email-already-in-use': 'Email is already in use.',
        'auth/weak-password': 'Password must be at least 8 characters long.',
        'auth/invalid-email': 'Email is not valid.',
      };
      setError(messages[createError.code] || 'Error creating admin account.');
    } finally {
      setCreating(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesPlan = filter === 'all' || user.plan === filter;
      const matchesSearch = !query || user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query);
      return matchesPlan && matchesSearch;
    });
  }, [filter, search, users]);

  const premiumCount = users.filter((user) => user.plan === 'premium').length;
  const freeCount = users.length - premiumCount;
  const adminCount = users.filter((user) => user.role === 'admin').length;

  return (
    <div className="admin-users">
      <div className="admin-users__intro">
        <div>
          <h2>User management</h2>
          <p>Manage learners and monitor their subscription plans.</p>
        </div>
        <button className="admin-users__refresh" type="button" onClick={loadUsers} disabled={loading}>
          <IconRefresh size={16} className={loading ? 'admin-users__spin' : ''} /> Refresh
        </button>
        <button className="admin-primary-button" type="button" onClick={() => setIsCreateOpen(true)}><IconPlus size={16} /> Create admin</button>
      </div>

      <div className="admin-users__stats">
        <div><IconUsers size={20} /><span>Total users<strong>{users.length}</strong></span></div>
        <div><span className="admin-users__dot admin-users__dot--free" /><span>Free plan<strong>{freeCount}</strong></span></div>
        <div><IconCrown size={20} /><span>Premium plan<strong>{premiumCount}</strong></span></div>
        <div><IconShield size={20} /><span>Total admins<strong>{adminCount}</strong></span></div>
      </div>

      <section className="admin-users__panel">
        <div className="admin-users__toolbar">
          <label className="admin-users__search">
            <IconSearch size={17} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or email..." />
          </label>
          <div className="admin-users__filters" aria-label="Filter users by plan">
            {['all', 'free', 'premium'].map((option) => (
              <button key={option} type="button" className={filter === option ? 'is-active' : ''} onClick={() => setFilter(option)}>
                {option === 'all' ? 'All users' : option[0].toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="admin-users__error">{error}</p>}
        {notice && <p className="admin-users__notice">{notice}</p>}
        {loading ? (
          <p className="admin-users__state">Loading users...</p>
        ) : filteredUsers.length === 0 ? (
          <p className="admin-users__state">No users match your filters.</p>
        ) : (
          <div className="admin-users__table-wrap">
            <table className="admin-users__table">
              <thead><tr><th>User</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td><div className="admin-users__identity"><span>{user.name[0].toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.email}</small></div></div></td>
                    <td><select className={`admin-users__role-select admin-users__role-select--${user.role}`} value={user.role} onChange={(event) => updateRole(user, event.target.value)}><option value="user">User</option><option value="admin">Admin</option></select></td>
                    {/* <td><span className={`admin-users__plan admin-users__plan--${user.plan}`}>{user.plan === 'premium' && <IconCrown size={13} />}{user.plan}</span></td> */}
                    <td><span className={`admin-users__status ${user.verified ? 'is-verified' : ''}`}><i />{user.verified ? 'Verified' : 'Pending'}</span></td>
                    <td><div className="admin-users__actions"><button type="button" title="Change role" onClick={() => updateRole(user, user.role === 'admin' ? 'user' : 'admin')}><IconShield size={15} /></button><button type="button" title="Delete profile" onClick={() => removeProfile(user)}><IconTrash size={15} /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {isCreateOpen && <div className="admin-users__modal-backdrop"><form className="admin-users__modal" onSubmit={createAdmin}><div className="admin-users__modal-heading"><div><h3>Create admin account</h3><p>Account can sign in immediately after creation.</p></div><button type="button" onClick={() => setIsCreateOpen(false)}><IconX size={18} /></button></div><label>Fullname<input value={newAdmin.name} onChange={(event) => setNewAdmin({ ...newAdmin, name: event.target.value })} placeholder="Administrator" /></label><label>Email<input type="email" required value={newAdmin.email} onChange={(event) => setNewAdmin({ ...newAdmin, email: event.target.value })} placeholder="admin@example.com" /></label><label>Password<input type="password" required minLength={6} value={newAdmin.password} onChange={(event) => setNewAdmin({ ...newAdmin, password: event.target.value })} placeholder="At least 8 characters" /></label><div className="admin-users__modal-actions"><button type="button" onClick={() => setIsCreateOpen(false)}>Cancel</button><button className="admin-primary-button" type="submit" disabled={creating}>{creating ? 'Currently creating...' : 'Create account'}</button></div></form></div>}
    </div>
  );
}
