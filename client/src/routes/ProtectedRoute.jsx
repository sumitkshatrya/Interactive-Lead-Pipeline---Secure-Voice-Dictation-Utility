import { useAuth } from '../state/AuthContext.jsx';
import { Navigate, useLocation } from 'react-router-dom';

function isTokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export default function ProtectedRoute({ children }) {
  const { token, logout } = useAuth();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (isTokenExpired(token)) {
    logout();
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
