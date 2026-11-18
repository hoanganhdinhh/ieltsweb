import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { IconChartBar, IconCircleCheck, IconCrown, IconRefresh, IconUsers } from '@tabler/icons-react';
import { db } from '../../firebase';
import './AdminBilling.css';

const defaultPlans = [
  { id: 'free', name: 'Free', price: 0, description: 'Basic access for every learner', color: 'slate' },
  { id: 'premium', name: 'Premium', price: 199000, description: 'Full IELTS practice experience', color: 'amber' },
];

const formatCurrency = (value) => Number(value || 0).toLocaleString('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });

export default function AdminSubscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSubscriptions = async () => {
    setLoading(true);
    setError('');
    try {
      const snapshot = await getDocs(collection(db, 'transactions'));
      const latestByUser = new Map();
      snapshot.docs
        .map((item) => ({ id: item.id, ...item.data() }))
        .filter((item) => item.status === 'paid' || item.status === 'approved')
        .sort((first, second) => {
          const firstTime = first.paidAt?.toMillis?.() || first.createdAt?.toMillis?.() || 0;
          const secondTime = second.paidAt?.toMillis?.() || second.createdAt?.toMillis?.() || 0;
          return secondTime - firstTime;
        })
        .forEach((item) => {
          if (!latestByUser.has(item.userId)) latestByUser.set(item.userId, item);
        });
      setSubscriptions(Array.from(latestByUser.values()));
    } catch (loadError) {
      console.error('Error loading subscriptions:', loadError);
      setError('Error loading subscription data. Please check your Firestore permissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSubscriptions(); }, []);

  const countForPlan = (plan) => subscriptions.filter((item) => (item.plan || 'free') === plan).length;
  const activeSubscriptions = subscriptions.filter((item) => (item.subscriptionStatus || 'active') === 'active').length;

  return (
    <div className="admin-billing">
      <div className="admin-billing__intro">
        <div>
          <span className="admin-billing__eyebrow">Revenue & access</span>
          <h2>Subscription plans</h2>
          <p>Monitor plans, active members and subscription periods in one place.</p>
        </div>
        <button className="admin-users__refresh" type="button" onClick={loadSubscriptions} disabled={loading}>
          <IconRefresh size={16} className={loading ? 'admin-billing__spin' : ''} /> Refresh data
        </button>
      </div>
      {error && <p className="admin-users__error">{error}</p>}
      <div className="admin-billing__overview">
        <div className="admin-billing__overview-card">
          <span className="admin-billing__overview-icon admin-billing__overview-icon--blue"><IconUsers size={18} /></span>
          <span><small>Total subscribers</small><strong>{subscriptions.length}</strong></span>
        </div>
        <div className="admin-billing__overview-card">
          <span className="admin-billing__overview-icon admin-billing__overview-icon--green"><IconCircleCheck size={18} /></span>
          <span><small>Active subscriptions</small><strong>{activeSubscriptions}</strong></span>
        </div>
        <div className="admin-billing__overview-card">
          <span className="admin-billing__overview-icon admin-billing__overview-icon--purple"><IconChartBar size={18} /></span>
          <span><small>Premium share</small><strong>{subscriptions.length ? `${Math.round((countForPlan('premium') / subscriptions.length) * 100)}%` : '0%'}</strong></span>
        </div>
      </div>
      <div className="admin-plan-grid">
        {defaultPlans.map((plan) => (
          <article className={`admin-plan-card admin-plan-card--${plan.color}`} key={plan.id}>
            <div className="admin-plan-card__heading"><div className="admin-plan-card__icon">{plan.id === 'premium' ? <IconCrown size={20} /> : <IconUsers size={20} />}</div><span className="admin-plan-card__tag">{plan.id === 'premium' ? 'POPULAR' : 'DEFAULT'}</span></div>
            <h3>{plan.name}</h3><p>{plan.description}</p>
            <strong>{plan.price ? formatCurrency(plan.price) : 'Free'}{plan.price ? <small>/ month</small> : null}</strong>
            <div className="admin-plan-card__footer"><span>Active subscribers</span><b>{countForPlan(plan.id)}</b></div>
          </article>
        ))}
      </div>
      <section className="admin-billing__panel">
        <div className="admin-billing__panel-heading">
          <div><h3>Subscription records</h3><p>Latest paid subscription from the <code>transactions</code> collection</p></div>
          <span className="admin-billing__record-count">{subscriptions.length} records</span>
        </div>
        {loading ? <p className="admin-users__state">Loading subscriptions...</p> : subscriptions.length === 0 ? <p className="admin-users__state">No subscription records yet. Existing users are shown as Free on the Users page.</p> : (
          <div className="admin-users__table-wrap"><table className="admin-users__table"><thead><tr><th>User ID</th><th>Plan</th><th>Status</th><th>Period end</th></tr></thead><tbody>
            {subscriptions.map((subscription, index) => <tr key={subscription.id || `${subscription.userId}-${index}`}><td className="admin-billing__user-id">{subscription.userId || subscription.uid || '—'}</td><td><span className={`admin-users__plan admin-users__plan--${subscription.plan === 'premium' ? 'premium' : 'free'}`}>{subscription.plan || 'free'}</span></td><td><span className={`admin-users__status ${subscription.subscriptionStatus === 'active' ? 'is-verified' : ''}`}><i />{subscription.subscriptionStatus || 'active'}</span></td><td className="admin-users__date">{subscription.currentPeriodEnd ? new Date(subscription.currentPeriodEnd).toLocaleDateString('vi-VN') : '—'}</td></tr>)}
          </tbody></table></div>
        )}
      </section>
    </div>
  );
}
