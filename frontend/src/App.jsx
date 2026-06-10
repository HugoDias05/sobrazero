import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

import Onboarding from './pages/Onboarding';
import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import Feed from './pages/Feed';
import DetalheLote from './pages/DetalheLote';
import Favoritos from './pages/Favoritos';
import Perfil from './pages/Perfil';
import DashboardEstabelecimento from './pages/estabelecimento/DashboardEstabelecimento';
import CriarLote from './pages/estabelecimento/CriarLote';

function RootRedirect() {
  const { usuario, loading } = useAuth();
  if (loading) return null;
  if (!usuario) return <Onboarding />;
  if (usuario.tipo === 'estabelecimento') return <Navigate to="/estabelecimento/dashboard" replace />;
  return <Navigate to="/feed" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />

          <Route path="/feed" element={
            <PrivateRoute tipo="consumidor"><Feed /></PrivateRoute>
          } />
          <Route path="/lote/:id" element={
            <PrivateRoute><DetalheLote /></PrivateRoute>
          } />
          <Route path="/favoritos" element={
            <PrivateRoute tipo="consumidor"><Favoritos /></PrivateRoute>
          } />
          <Route path="/perfil" element={
            <PrivateRoute tipo="consumidor"><Perfil /></PrivateRoute>
          } />

          <Route path="/estabelecimento/dashboard" element={
            <PrivateRoute tipo="estabelecimento"><DashboardEstabelecimento /></PrivateRoute>
          } />
          <Route path="/estabelecimento/criar-lote" element={
            <PrivateRoute tipo="estabelecimento"><CriarLote /></PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
