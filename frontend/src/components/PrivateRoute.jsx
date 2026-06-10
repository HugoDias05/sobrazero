import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children, tipo }) {
  const { usuario, loading } = useAuth();

  if (loading) return null;
  if (!usuario) return <Navigate to="/login" replace />;
  if (tipo && usuario.tipo !== tipo) {
    return <Navigate to={usuario.tipo === 'estabelecimento' ? '/estabelecimento/dashboard' : '/feed'} replace />;
  }
  return children;
}
