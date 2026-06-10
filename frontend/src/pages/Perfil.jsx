import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';
import './Perfil.css';

export default function Perfil() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/lotes/minhas-reservas')
      .then(setReservas)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function handleSair() {
    logout();
    navigate('/');
  }

  const inicial = usuario?.nome?.charAt(0).toUpperCase() || '?';

  return (
    <div className="perfil-container">
      <div className="perfil-header">
        <div className="perfil-avatar">{inicial}</div>
        <h2 className="perfil-nome">{usuario?.nome}</h2>
        <p className="perfil-email">{usuario?.email}</p>
      </div>

      <div className="perfil-content">
        <div className="impacto-card">
          <h3 className="impacto-title">Meu Impacto 🌱</h3>
          <p className="impacto-count">
            <strong>{reservas.length}</strong> lote{reservas.length !== 1 ? 's' : ''} salvo{reservas.length !== 1 ? 's' : ''} do desperdício
          </p>
          <p className="impacto-sub">Obrigado por fazer a diferença!</p>
        </div>

        <section className="perfil-section">
          <h4 className="section-heading">Minhas Reservas</h4>
          {loading ? (
            <div className="reservas-loading">
              {[1, 2].map(i => <div key={i} className="reserva-skeleton" />)}
            </div>
          ) : reservas.length === 0 ? (
            <p className="empty-reservas">Você ainda não fez reservas.</p>
          ) : (
            <div className="reservas-list">
              {reservas.map(r => (
                <div key={r.id} className="reserva-card">
                  <div className="reserva-info">
                    <p className="reserva-titulo">{r.titulo}</p>
                    <p className="reserva-estab">{r.nome_estabelecimento}</p>
                  </div>
                  <div className="reserva-right">
                    <span className="reserva-preco">R$ {Number(r.preco).toFixed(2)}</span>
                    <span className="reserva-badge">Reservado</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="perfil-section">
          <h4 className="section-heading">Configurações</h4>
          <div className="config-list">
            <button className="config-item">
              <span>Editar Perfil</span>
              <ChevronIcon />
            </button>
            <button className="config-item">
              <span>Alterar Senha</span>
              <ChevronIcon />
            </button>
            <button className="config-item config-sair" onClick={handleSair}>
              <span>Sair</span>
              <ChevronIcon />
            </button>
          </div>
        </section>
      </div>

      <div style={{ height: 80 }} />
      <BottomNav />
    </div>
  );
}

function ChevronIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>;
}
