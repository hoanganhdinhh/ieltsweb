import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { IconArrowLeft, IconReceipt, IconRefresh } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase';
import './UserBilling.css';

const formatMoney = (value) => Number(value || 0).toLocaleString('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
const formatDate = (value) => {
  if (!value) return 'currently update';
  const date = typeof value?.toDate === 'function' ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? 'currently update' : date.toLocaleString('vi-VN');
};

export default function UserTransactions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    setError('');

    const transactionsQuery = query(collection(db, 'transactions'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(
      transactionsQuery,
      (snapshot) => {
        setTransactions(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
        setLoading(false);
      },
      (loadError) => {
        console.error('Error loading transactions:', loadError);
        setError('Error loading Transaction history. Please try again later.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, refreshKey]);

  return (
    <div className="user-billing user-transactions">
      <header className="user-billing__header">
        <div>
          <button className="user-billing__back" type="button" onClick={() => navigate('/subscriptions')}><IconArrowLeft size={17} /> Back to Subscriptions</button>
          <h1>My Transactions</h1>
          <p>Track your transactions and subscribed plans.</p>
        </div>
        <button className="user-billing__refresh" type="button" onClick={() => setRefreshKey((key) => key + 1)} disabled={loading}><IconRefresh size={16} /> Refresh</button>
      </header>

      {error && <div className="user-billing__alert user-billing__alert--error">{error}</div>}
      <section className="user-transactions__panel">
        <div className="user-transactions__panel-heading"><div className="user-transactions__title"><IconReceipt size={20} /><div><h2>My Transactions</h2><p>{transactions.length} transactions</p></div></div></div>
        {loading ? <p className="user-transactions__state">Loading transactions...</p> : transactions.length === 0 ? (
          <div className="user-transactions__empty"><span>🧾</span><h3>No transactions yet</h3><p>Select a Plan to start your practice journey.</p><button type="button" onClick={() => navigate('/subscriptions')}>view cac Plan</button></div>
        ) : (
          <div className="user-transactions__table-wrap"><table className="user-transactions__table"><thead><tr><th> Transaction ID</th><th>Plan</th><th>Amount</th><th>Status</th><th>Time</th></tr></thead><tbody>
            {[...transactions].sort((first, second) => {
              const firstTime = first.createdAt?.toMillis?.() || new Date(first.createdAt || 0).getTime();
              const secondTime = second.createdAt?.toMillis?.() || new Date(second.createdAt || 0).getTime();
              return secondTime - firstTime;
            }).map((transaction) => <tr key={transaction.id}><td className="user-transactions__id">{(transaction.transactionId || transaction.id).slice(0, 12).toUpperCase()}</td><td><strong>{transaction.planName || transaction.plan || 'Free'}</strong></td><td className="user-transactions__amount">{formatMoney(transaction.amount)}</td><td><span className={`user-transactions__status user-transactions__status--${transaction.status === 'paid' || transaction.status === 'success' ? 'paid' : 'pending'}`}>{transaction.status === 'paid' || transaction.status === 'success' ? 'Paid' : 'Processing'}</span></td><td>{formatDate(transaction.createdAt || transaction.paidAt)}</td></tr>)}
          </tbody></table></div>
        )}
      </section>
    </div>
  );
}
