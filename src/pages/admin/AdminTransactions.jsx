import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { IconCheck, IconX, IconSearch } from '@tabler/icons-react';
import { db } from '../../firebase';
import './AdminTransactions.css';

const formatCurrency = (value) =>
  Number(value).toLocaleString('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  });

const formatDate = (timestamp) => {
  if (!timestamp) return '—';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleString('vi-VN');
};

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState('verifying'); //Default filter to show "Pending" transactions
  const [searchTerm, setSearchTerm] = useState('');
  const [processingId, setProcessingId] = useState(null);

  // 1. Lắng nghe danh sách giao dịch theo thời gian thực (Realtime)
  useEffect(() => {
    const q = query(collection(db, 'transactions'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        orderCode: `IELTS ${doc.id.slice(0, 8).toUpperCase()}`,
        ...doc.data(),
      }));
      setTransactions(list);
    });

    return () => unsubscribe();
  }, []);

  // 2. Xử lý DUYỆT giao dịch -> Đổi status thành 'paid' & Kích hoạt gói cho User
  const handleApprove = async (tx) => {
    if (!window.confirm(`Confirm received ${formatCurrency(tx.amount)} for order ${tx.orderCode}?`)) return;
    
    setProcessingId(tx.id);
    try {
      const subscriptionRef = doc(db, 'subscriptions', tx.userId);
      const subscriptionSnapshot = await getDoc(subscriptionRef);
      let alreadyActive = false;

      if (subscriptionSnapshot.exists()) {
        const subscription = subscriptionSnapshot.data();
        const expiration = subscription.currentPeriodEnd;
        const expirationTime = expiration
          ? (expiration.toDate?.() || new Date(expiration)).getTime()
          : null;
        alreadyActive = subscription.plan === 'premium' &&
          subscription.status === 'active' &&
          (expirationTime === null || expirationTime > Date.now());
      } else {
        const userTransactions = await getDocs(query(
          collection(db, 'transactions'),
          where('userId', '==', tx.userId)
        ));
        alreadyActive = userTransactions.docs.some((transaction) => {
          const data = transaction.data();
          if (transaction.id === tx.id || (data.status !== 'paid' && data.status !== 'approved')) return false;
          if (!data.currentPeriodEnd) return true;
          const expiration = data.currentPeriodEnd.toDate?.() || new Date(data.currentPeriodEnd);
          return expiration.getTime() > Date.now();
        });
      }

      if (alreadyActive) {
        alert('This user already has an active Premium plan.');
        return;
      }

      const currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      const batch = writeBatch(db);
      batch.update(doc(db, 'transactions', tx.id), {
        status: 'paid',
        paidAt: serverTimestamp(),
      });
      batch.set(subscriptionRef, {
        userId: tx.userId,
        userEmail: tx.userEmail || '',
        plan: tx.plan || 'premium',
        status: 'active',
        amount: tx.amount || 0,
        currentPeriodEnd,
        transactionId: tx.id,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      alert(`Confirm received ${formatCurrency(tx.amount)} for order ${tx.orderCode}!`);
    } catch (error) {
      console.error('Lỗi duyệt giao dịch:', error);
      alert('Có lỗi xảy ra khi duyệt giao dịch.');
    } finally {
      setProcessingId(null);
    }
  };

  // 3. Xử lý TỪ CHỐI giao dịch (Sai số tiền, chưa nhận được tiền...)
  const handleReject = async (tx) => {
    if (!window.confirm(`Reject transaction ${tx.orderCode}?`)) return;

    setProcessingId(tx.id);
    try {
      await updateDoc(doc(db, 'transactions', tx.id), {
        status: 'rejected',
        rejectedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error rejecting transaction:', error);
      alert('Cannot reject transaction.');
    } finally {
      setProcessingId(null);
    }
  };

  // Lọc dữ liệu theo tab trạng thái và ô tìm kiếm
  const filteredTransactions = transactions.filter((tx) => {
    const matchesStatus = filter === 'all' ? true : tx.status === filter;
    const matchesSearch =
      tx.orderCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.userEmail && tx.userEmail.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const summary = [
    { label: 'Pending', value: transactions.filter((tx) => tx.status === 'pending').length, tone: 'warning' },
    { label: 'Paid', value: transactions.filter((tx) => tx.status === 'paid').length, tone: 'success' },
    { label: 'Total Transactions', value: transactions.length, tone: 'primary' },
    {
      label: 'Revenue',
      value: formatCurrency(transactions.filter((tx) => tx.status === 'paid').reduce((total, tx) => total + Number(tx.amount || 0), 0)),
      tone: 'revenue',
    },
  ];

  // logic to render status badge with different colors based on status
  const renderStatusBadge = (status) => {
    const styles = {
      pending: { bg: '#f1f5f9', color: '#475569', label: 'Pending' },
      verifying: { bg: '#fef3c7', color: '#d97706', label: 'Verifying' },
      paid: { bg: '#dcfce7', color: '#16a34a', label: 'Paid' },
      rejected: { bg: '#fee2e2', color: '#dc2626', label: 'Rejected' },
    };
    const current = styles[status] || styles.pending;
    return (
      <span
        style={{
          backgroundColor: current.bg,
          color: current.color,
          padding: '4px 10px',
          borderRadius: '999px',
          fontSize: '12px',
          fontWeight: '600',
        }}
      >
        {current.label}
      </span>
    );
  };

  return (
    <div className="admin-transactions">
      <header className="admin-transactions__intro">
        <div>
          {/* <span className="admin-transactions__eyebrow">Payment center</span> */}
          <h2>Manage Transactions</h2>
          <p>Quickly reconcile payments and activate student packages.</p>
        </div>
        <span className="admin-transactions__live"><i /> Updating...</span>
      </header>

      <div className="admin-transactions__summary">
        {summary.map((item) => (
          <div className={`admin-transactions__stat admin-transactions__stat--${item.tone}`} key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>

      <section className="admin-transactions__panel">
        <div className="admin-transactions__toolbar">
          <div className="admin-transactions__tabs">
          {[
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'Pending' },
            { id: 'paid', label: 'Paid' },
            { id: 'rejected', label: 'Rejected' },
            { id: 'verifying', label: 'Verifying' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={filter === tab.id ? 'is-active' : ''}
            >
              {tab.label}
            </button>
          ))}
          </div>

          <label className="admin-transactions__search">
            <IconSearch size={18} />
          <input
            type="text"
            placeholder="Search by IELTS code or email"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          </label>
        </div>

        <div className="admin-transactions__table-wrap">
          <table className="admin-transactions__table">
            <thead>
            <tr>
              <th>IELTS Code</th>
              <th>Student</th>
              <th>Registration Package</th>
              <th>Amount</th>
              <th>Created Time</th>
              <th>Status</th>
              <th className="is-right">Actions</th>
            </tr>
            </thead>
            <tbody>
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan="7" className="admin-transactions__empty">
                  No transactions found.
                </td>
              </tr>
            ) : (
              filteredTransactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="admin-transactions__order">{tx.orderCode}</td>
                  <td><span className="admin-transactions__email">{tx.userEmail || tx.userId}</span></td>
                  <td><strong>{tx.planName || '—'}</strong></td>
                  <td className="admin-transactions__amount">{formatCurrency(tx.amount)}</td>
                  <td className="admin-transactions__date">{formatDate(tx.createdAt)}</td>
                  <td>{renderStatusBadge(tx.status)}</td>
                  <td className="is-right">
                    {(tx.status === 'verifying' || tx.status === 'pending') && (
                      <div className="admin-transactions__actions">
                        <button
                          type="button"
                          disabled={processingId === tx.id}
                          onClick={() => handleApprove(tx)}
                          className="admin-transactions__approve"
                        >
                          <IconCheck size={16} /> Approve
                        </button>
                        <button
                          type="button"
                          disabled={processingId === tx.id}
                          onClick={() => handleReject(tx)}
                          className="admin-transactions__reject"
                        >
                          <IconX size={16} /> Reject
                        </button>
                      </div>
                    )}
                    {tx.status === 'paid' && <span className="admin-transactions__complete">Complete</span>}
                  </td>
                </tr>
              ))
            )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}