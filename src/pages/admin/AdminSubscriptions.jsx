import { useEffect, useState } from 'react';
import { collection, doc, getDocs, serverTimestamp, writeBatch } from 'firebase/firestore';
import { IconChartBar, IconCircleCheck, IconCrown, IconRefresh, IconUsers } from '@tabler/icons-react';
import { db } from '../../firebase';
import './AdminBilling.css';

const defaultPlans = [
  { id: 'free', name: 'Free', price: 0, description: 'Basic access for every learner', color: 'slate' },
  { id: 'premium', name: 'Premium', price: 199000, description: 'Full IELTS practice experience', color: 'amber' },
];

const formatCurrency = (value) => Number(value || 0).toLocaleString('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
const getExpirationDate = (value) => value?.toDate?.() || (value ? new Date(value) : null);
const isActiveSubscription = (subscription) => {
  if ((subscription.status || 'active') !== 'active') return false;
  const expiration = getExpirationDate(subscription.currentPeriodEnd);
  return !expiration || expiration.getTime() > Date.now();
};

export default function AdminSubscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSubscriptions = async () => {
    setLoading(true);
    setError('');
    try {
      const [subscriptionSnapshot, transactionSnapshot] = await Promise.all([
        getDocs(collection(db, 'subscriptions')),
        getDocs(collection(db, 'transactions')),
      ]);
      const subscriptionsByUser = new Map(
        subscriptionSnapshot.docs.map((item) => [item.id, { id: item.id, ...item.data() }])
      );
      const latestLegacySubscriptionByUser = new Map();

      transactionSnapshot.docs
        .map((item) => ({ id: item.id, ...item.data() }))
        .filter((item) =>
          item.userId &&
          item.plan === 'premium' &&
          (item.status === 'paid' || item.status === 'approved') &&
          !subscriptionsByUser.has(item.userId)
        )
        .sort((first, second) => {
          const firstTime = first.paidAt?.toMillis?.() || first.createdAt?.toMillis?.() || 0;
          const secondTime = second.paidAt?.toMillis?.() || second.createdAt?.toMillis?.() || 0;
          return secondTime - firstTime;
        })
        .forEach((item) => {
          if (!latestLegacySubscriptionByUser.has(item.userId)) {
            latestLegacySubscriptionByUser.set(item.userId, item);
          }
        });

      const legacySubscriptions = Array.from(latestLegacySubscriptionByUser.values());
      for (let offset = 0; offset < legacySubscriptions.length; offset += 450) {
        const batch = writeBatch(db);
        legacySubscriptions.slice(offset, offset + 450).forEach((item) => {
          batch.set(doc(db, 'subscriptions', item.userId), {
            userId: item.userId,
            userEmail: item.userEmail || item.email || '',
            plan: item.plan,
            status: item.subscriptionStatus || 'active',
            amount: Number(item.amount || 0),
            currentPeriodEnd: item.currentPeriodEnd || null,
            transactionId: item.id,
            updatedAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }

      legacySubscriptions.forEach((item) => {
        subscriptionsByUser.set(item.userId, {
          ...item,
          id: item.userId,
          status: item.subscriptionStatus || 'active',
        });
      });
      setSubscriptions(Array.from(subscriptionsByUser.values()));
    } catch (loadError) {
      console.error('Error loading subscriptions:', loadError);
      setError('Error loading subscription data. Please check your Firestore permissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSubscriptions(); }, []);

  const countForPlan = (plan) => subscriptions.filter((item) => isActiveSubscription(item) && (item.plan || 'free') === plan).length;
  const activeSubscriptions = subscriptions.filter(isActiveSubscription).length;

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
      {/* <div className="admin-plan-grid">
        {defaultPlans.map((plan) => (
          <article className={`admin-plan-card admin-plan-card--${plan.color}`} key={plan.id}>
            <div className="admin-plan-card__heading"><div className="admin-plan-card__icon">{plan.id === 'premium' ? <IconCrown size={20} /> : <IconUsers size={20} />}</div><span className="admin-plan-card__tag">{plan.id === 'premium' ? 'POPULAR' : 'DEFAULT'}</span></div>
            <h3>{plan.name}</h3><p>{plan.description}</p>
            <strong>{plan.price ? formatCurrency(plan.price) : 'Free'}{plan.price ? <small>/ month</small> : null}</strong>
            <div className="admin-plan-card__footer"><span>Active subscribers</span><b>{countForPlan(plan.id)}</b></div>
          </article>
        ))}
      </div> */}
      <section className="admin-billing__panel">
        <div className="admin-billing__panel-heading">
          <div><h3>Subscription records</h3><p>Current plan records from the <code>subscriptions</code> collection</p></div>
          <span className="admin-billing__record-count">{subscriptions.length} records</span>
        </div>
        {loading ? <p className="admin-users__state">Loading subscriptions...</p> : subscriptions.length === 0 ? <p className="admin-users__state">No subscription records yet. Existing users are shown as Free on the Users page.</p> : (
          <div className="admin-users__table-wrap"><table className="admin-users__table"><thead><tr><th>User ID</th><th>Email</th><th>Plan</th><th>Status</th><th>Period end</th></tr></thead><tbody>
            {subscriptions.map((subscription, index) => {
              const active = isActiveSubscription(subscription);
              const expiration = getExpirationDate(subscription.currentPeriodEnd);
              return <tr key={subscription.id || `${subscription.userId}-${index}`}><td className="admin-billing__user-id">{subscription.userId || subscription.uid || '—'}</td><td>{subscription.userEmail || '—'}</td><td><span className={`admin-users__plan admin-users__plan--${subscription.plan === 'premium' ? 'premium' : 'free'}`}>{subscription.plan || 'free'}</span></td><td><span className={`admin-users__status ${active ? 'is-verified' : ''}`}><i />{active ? 'active' : 'expired'}</span></td><td className="admin-users__date">{expiration && !Number.isNaN(expiration.getTime()) ? expiration.toLocaleDateString('vi-VN') : '—'}</td></tr>;
            })}
          </tbody></table></div>
        )}
      </section>
    </div>
  );
}
