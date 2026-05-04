import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, adminOnly }) {
  const token = localStorage.getItem('hf_token');
  const user  = JSON.parse(localStorage.getItem('hf_user') ?? 'null');

  if (!token)               return <Navigate to="/auth" replace />;
  if (adminOnly && user?.role !== 'admin')
                             return <Navigate to="/dashboard" replace />;
  return children;
}