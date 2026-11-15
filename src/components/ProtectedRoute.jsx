import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  //If the user is not authenticated, redirect add to the login page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
