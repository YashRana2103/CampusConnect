import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div className="page-wrap"><div className="empty-state">Loading...</div></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}
