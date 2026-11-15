import { useEffect, useState } from 'react';
import { IconArrowUpRight, IconCategory, IconDeviceGamepad2, IconSparkles } from '@tabler/icons-react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { game_DATA } from '../../data/gamedetail';
import './AdminDashboard.css';

const stats = [
  { label: 'Total games', value: game_DATA.length, change: 'Available now', icon: IconDeviceGamepad2, color: 'blue' },
  { label: 'Skill categories', value: new Set(game_DATA.map((game) => game.category)).size, change: 'Across the library', icon: IconCategory, color: 'violet' },
  { label: 'Featured games', value: game_DATA.filter((game) => game.tag).length, change: 'Highlighted content', icon: IconSparkles, color: 'green' },
];

const getTimestamp = (value) => {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const formatActivityTime = (value) => {
  if (!value) return 'Recently';
  const elapsedMinutes = Math.max(0, Math.floor((Date.now() - getTimestamp(value)) / 60000));
  if (elapsedMinutes < 1) return 'Just now';
  if (elapsedMinutes < 60) return `${elapsedMinutes} min ago`;
  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours}h ago`;
  return `${Math.floor(elapsedHours / 24)}d ago`;
};

export default function AdminDashboar({ title = 'Dashboard' }) {
  const [recentActivity, setRecentActivity] = useState([]);
  const [activityError, setActivityError] = useState('');

  useEffect(() => {
    const loadRecentActivity = async () => {
      try {
        const [usersSnapshot, transactionsSnapshot] = await Promise.all([
          getDocs(collection(db, 'users')),
          getDocs(collection(db, 'transactions')),
        ]);
        const activities = [
          ...usersSnapshot.docs.map((snapshot) => {
            const user = snapshot.data();
            return {
              id: `user-${snapshot.id}`,
              title: 'New user registered',
              detail: user.fullName || user.name || user.email || 'Unnamed user',
              createdAt: user.createdAt,
              color: 'blue',
            };
          }),
          ...transactionsSnapshot.docs.map((snapshot) => {
            const transaction = snapshot.data();
            return {
              id: `transaction-${snapshot.id}`,
              title: 'New transaction',
              detail: transaction.email || transaction.userEmail || 'User payment activity',
              createdAt: transaction.createdAt || transaction.paidAt,
              color: 'green',
            };
          }),
        ];
        setRecentActivity(activities.sort((first, second) => getTimestamp(second.createdAt) - getTimestamp(first.createdAt)).slice(0, 5));
      } catch (error) {
        console.error('Unable to load recent user activity:', error);
        setActivityError('Unable to load recent user activity.');
      }
    };

    loadRecentActivity();
  }, []);

  if (title !== 'Dashboard') {
    return (
      <section className="admin-empty-page">
        <h2>{title}</h2>
        <p>This section is ready for your {title.toLowerCase()} management tools.</p>
      </section>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__intro">
        <div>
          <h2>Good morning, Admin</h2>
          <p>Manage your IELTS game library and practice content.</p>
        </div>
        <button className="admin-primary-button" type="button">View game library <IconArrowUpRight size={16} /></button>
      </div>
      <div className="admin-stats">
        {stats.map(({ label, value, change, icon: Icon, color }) => (
          <article className="admin-stat-card" key={label}>
            <div className={`admin-stat-card__icon admin-stat-card__icon--${color}`}><Icon size={21} /></div>
            <div><p>{label}</p><strong>{value}</strong><span>{change} <small>vs last month</small></span></div>
          </article>
        ))}
      </div>
      <section className="admin-panel">
        <div className="admin-panel__heading"><div><h3>Game library</h3><p>Available games in your IELTS practice platform</p></div><button type="button">View all</button></div>
        <div className="admin-activity-list">
          {game_DATA.slice(0, 3).map((game, index) => (
            <div key={game.id}>
              <span className={`admin-activity-dot admin-activity-dot--${['blue', 'green', 'violet'][index]}`} />
              <p><strong>{game.title}</strong><small>{game.category} practice game</small></p>
              <time>{game.tag || 'Available'}</time>
            </div>
          ))}
        </div>
      </section>
      <section className="admin-panel admin-dashboard__recent-activity">
        <div className="admin-panel__heading"><div><h3>Recent activity</h3><p>Latest activity from your users</p></div><button type="button">View all</button></div>
        <div className="admin-activity-list">
          {activityError ? <p className="admin-users__error">{activityError}</p> : recentActivity.length === 0 ? (
            <p className="admin-users__state">No user activity yet.</p>
          ) : recentActivity.map((activity) => (
            <div key={activity.id}>
              <span className={`admin-activity-dot admin-activity-dot--${activity.color}`} />
              <p><strong>{activity.title}</strong><small>{activity.detail}</small></p>
              <time>{formatActivityTime(activity.createdAt)}</time>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
