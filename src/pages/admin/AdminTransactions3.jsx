import { useEffect, useMemo, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { IconRefresh, IconSearch, IconReceipt } from '@tabler/icons-react';
import { db } from '../../firebase';
import './AdminBilling.css';

const formatMoney = (value) => Number(value || 0).toLocaleString('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
const formatDate = (value) => {
  if (!value) return '—';
  const date = typeof value?.toDate === 'function' ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('vi-VN');
};

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTransactions = async () => {
    setLoading(true); setError('');
    try {
      const snapshot = await getDocs(collection(db, 'transactions'));
      setTransactions(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
    } catch (loadError) {
      console.error('not the load Transaction history:', loadError);
      setError('not yet the load Transaction history. check permission doc Firestore.');
    } finally { setLoading(false); }
  };
  useEffect(() => { loadTransactions(); }, []);

  const filtered = useMemo(() => transactions.filter((item) => {
    const text = search.toLowerCase().trim();
    const matchesText = !text || `${item.userEmail || ''} ${item.userId || ''} ${item.transactionId || item.id}`.toLowerCase().includes(text);
    const itemStatus = item.status === 'success' ? 'paid' : (item.status || 'pending');
    return matchesText && (status === 'all' || itemStatus === status);
  }), [transactions, search, status]);
  const revenue = transactions.filter((item) => item.status === 'paid' || item.status === 'success').reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <div className="admin-billing">
      <div className="admin-billing__intro"><div><h2>Transaction history</h2><p>Review payments and subscription transactions from your users.</p></div><button className="admin-users__refresh" type="button" onClick={loadTransactions} disabled={loading}><IconRefresh size={16} /> Refresh</button></div>
      <div className="admin-transaction-summary"><div><IconReceipt size={20} /><span>Total transactions<strong>{transactions.length}</strong></span></div><div><span>Successful revenue<strong>{formatMoney(revenue)}</strong></span></div></div>
      <section className="admin-billing__panel">
        <div className="admin-users__toolbar"><label className="admin-users__search"><IconSearch size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search email, user ID or transaction ID..." /></label><div className="admin-users__filters">{['all', 'paid', 'pending', 'failed'].map((option) => <button key={option} type="button" className={status === option ? 'is-active' : ''} onClick={() => setStatus(option)}>{option[0].toUpperCase() + option.slice(1)}</button>)}</div></div>
        {error && <p className="admin-users__error">{error}</p>}
        {loading ? <p className="admin-users__state">Loading transactions...</p> : filtere?.length === 0 ? <p className="admin-users__state">No transactions match your filters.</p> : (
          <div className="admin-users__table-wrap"><table className="admin-users__table"><thead><tr><th>Transaction</th><th>User</th><th>Plan</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead><tbody>
            {filtere?.map((item) => <tr key={item.id}><td className="admin-billing__transaction-id">{item.transactionId || item.id}</td><td><strong>{item.userEmail || item.userId || '—'}</strong></td><td><span className={`admin-users__plan admin-users__plan--${item.plan === 'premium' ? 'premium' : 'free'}`}>{item.plan || 'free'}</span></td><td className="admin-billing__amount">{formatMoney(item.amount)}</td><td><span className={`admin-users__status ${item.status === 'paid' || item.status === 'success' ? 'is-verified' : ''}`}><i />{item.status || 'pending'}</span></td><td className="admin-users__date">{formatDate(item.createdAt || item.paidAt)}</td></tr>)}
          </tbody></table></div>
        )}
      </section>
    </div>
  );
}
