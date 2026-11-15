import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PremiumRoute({ children }) {
  const { subscriptionPlan, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && subscriptionPlan !== 'premium') {
      navigate('/subscriptions', { replace: true, state: { from: location.pathname } });
    }
  }, [loading, location.pathname, navigate, subscriptionPlan]);

  if (loading || subscriptionPlan !== 'premium') return null;
  return children;
}
