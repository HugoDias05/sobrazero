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
import EditarPerfilConsumidor from './pages/EditarPerfilConsumidor';
import AlterarSenha from './pages/AlterarSenha';
import DetalheReserva from './pages/DetalheReserva';
import TodosLotes from './pages/TodosLotes';
import PerfilEstabelecimento from './pages/PerfilEstabelecimento';
import DashboardEstabelecimento from './pages/estabelecimento/DashboardEstabelecimento';
import CriarLote from './pages/estabelecimento/CriarLote';
import EditarLote from './pages/estabelecimento/EditarLote';
import EditarPerfilEstabelecimento from './pages/estabelecimento/EditarPerfilEstabelecimento';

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
          <Route path="/lotes" element={
            <PrivateRoute tipo="consumidor"><TodosLotes /></PrivateRoute>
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
          <Route path="/perfil/editar" element={
            <PrivateRoute tipo="consumidor"><EditarPerfilConsumidor /></PrivateRoute>
          } />
          <Route path="/perfil/alterar-senha" element={
            <PrivateRoute><AlterarSenha /></PrivateRoute>
          } />
          <Route path="/reserva/:id" element={
            <PrivateRoute tipo="consumidor"><DetalheReserva /></PrivateRoute>
          } />
          <Route path="/estabelecimento/:id" element={
            <PrivateRoute><PerfilEstabelecimento /></PrivateRoute>
          } />

          <Route path="/estabelecimento/dashboard" element={
            <PrivateRoute tipo="estabelecimento"><DashboardEstabelecimento /></PrivateRoute>
          } />
          <Route path="/estabelecimento/criar-lote" element={
            <PrivateRoute tipo="estabelecimento"><CriarLote /></PrivateRoute>
          } />
          <Route path="/estabelecimento/editar-lote/:id" element={
            <PrivateRoute tipo="estabelecimento"><EditarLote /></PrivateRoute>
          } />
          <Route path="/estabelecimento/editar-perfil" element={
            <PrivateRoute tipo="estabelecimento"><EditarPerfilEstabelecimento /></PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
