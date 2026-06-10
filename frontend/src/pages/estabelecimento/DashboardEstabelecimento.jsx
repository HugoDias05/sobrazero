import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/Toast';
import './DashboardEstabelecimento.css';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function formatDateShort(str) {
  const d = new Date(str);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
    + ' às '
    + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export default function DashboardEstabelecimento() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [lotes, setLotes] = useState([]);
  const [stats, setStats] = useState({ lotes_ativos: 0, reservas_hoje: 0 });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [reservaModal, setReservaModal] = useState(null);
  const [reservaLoading, setReservaLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/api/lotes/meus'),
      api.get('/api/lotes/stats'),
    ])
      .then(([ls, st]) => {
        setLotes(ls);
        setStats(st);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleVerReserva(loteId, e) {
    e.stopPropagation();
    setReservaLoading(true);
    try {
      const data = await api.get(`/api/lotes/${loteId}/reserva`);
      setReservaModal(data);
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    } finally {
      setReservaLoading(false);
    }
  }

  const statusLabel = { disponivel: 'Disponível', reservado: 'Reservado', encerrado: 'Encerrado' };
  const statusClass = { disponivel: 'badge-green', reservado: 'badge-orange', encerrado: 'badge-gray' };

  return (
    <div className="dash-container">
      <header className="dash-header">
        <div>
          <h2 className="dash-greeting">Olá, {usuario?.nome}! 👋</h2>
          <p className="dash-subtitle">Gerencie seus lotes</p>
        </div>
        <div className="dash-header-actions">
          <button
            className="dash-edit-btn"
            onClick={() => navigate('/estabelecimento/editar-perfil')}
            title="Editar perfil"
          >
            <EditIcon />
          </button>
          <button className="dash-sair" onClick={() => { logout(); navigate('/'); }}>Sair</button>
        </div>
      </header>

      <div className="dash-content">
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-value">{stats.lotes_ativos}</span>
            <span className="stat-label">Lotes ativos</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.reservas_hoje}</span>
            <span className="stat-label">Reservas hoje</span>
          </div>
        </div>

        <button className="btn-primary criar-btn" onClick={() => navigate('/estabelecimento/criar-lote')}>
          + Criar Novo Lote
        </button>

        <h4 className="dash-section-title">Meus Lotes</h4>

        {loading ? (
          <div className="dash-lotes-list">
            {[1, 2, 3].map(i => <div key={i} className="dash-lote-skeleton" />)}
          </div>
        ) : lotes.length === 0 ? (
          <div className="dash-empty">
            <span>📦</span>
            <p>Nenhum lote criado ainda.</p>
            <span>Crie seu primeiro lote acima!</span>
          </div>
        ) : (
          <div className="dash-lotes-list">
            {lotes.map(lote => (
              <div
                key={lote.id}
                className="dash-lote-card dash-lote-card-clickable"
                onClick={() => navigate(`/estabelecimento/editar-lote/${lote.id}`)}
              >
                <div className="dash-lote-img">
                  {lote.imagem_url
                    ? <img src={`${BASE}${lote.imagem_url}`} alt={lote.titulo} />
                    : <div className="dash-lote-placeholder">{lote.titulo.charAt(0)}</div>
                  }
                </div>
                <div className="dash-lote-info">
                  <p className="dash-lote-titulo">{lote.titulo}</p>
                  <p className="dash-lote-preco">R$ {Number(lote.preco).toFixed(2)}</p>
                  <p className="dash-lote-horario">Até {lote.horario_limite}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                  <span className={`status-badge ${statusClass[lote.status]}`}>
                    {statusLabel[lote.status]}
                  </span>
                  {lote.status === 'reservado' && (
                    <button
                      className="ver-reserva-btn"
                      onClick={e => handleVerReserva(lote.id, e)}
                      disabled={reservaLoading}
                    >
                      Ver reserva →
                    </button>
                  )}
                  {lote.status !== 'reservado' && (
                    <span className="edit-hint">Editar →</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {reservaModal && (
        <div className="reserva-modal-overlay" onClick={() => setReservaModal(null)}>
          <div className="reserva-modal" onClick={e => e.stopPropagation()}>
            <button className="reserva-modal-close" onClick={() => setReservaModal(null)}>×</button>
            <h4 className="reserva-modal-title">Informações da Reserva</h4>
            <div className="reserva-modal-item">
              <span>👤</span>
              <div>
                <p className="reserva-modal-label">Reservado por</p>
                <p className="reserva-modal-value">{reservaModal.consumidor.nome}</p>
              </div>
            </div>
            <div className="reserva-modal-item">
              <span>📧</span>
              <div>
                <p className="reserva-modal-label">E-mail</p>
                <p className="reserva-modal-value">{reservaModal.consumidor.email}</p>
              </div>
            </div>
            <div className="reserva-modal-item">
              <span>📅</span>
              <div>
                <p className="reserva-modal-label">Data da reserva</p>
                <p className="reserva-modal-value">{formatDateShort(reservaModal.criado_em)}</p>
              </div>
            </div>
            <button className="btn-primary" style={{ marginTop: 8 }} onClick={() => setReservaModal(null)}>
              Fechar
            </button>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

function EditIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" /></svg>;
}
