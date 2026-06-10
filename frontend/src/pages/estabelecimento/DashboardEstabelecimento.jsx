import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/Toast';
import './DashboardEstabelecimento.css';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function DashboardEstabelecimento() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [lotes, setLotes] = useState([]);
  const [stats, setStats] = useState({ lotes_ativos: 0, reservas_hoje: 0 });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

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

  const statusLabel = { disponivel: 'Disponível', reservado: 'Reservado', encerrado: 'Encerrado' };
  const statusClass = { disponivel: 'badge-green', reservado: 'badge-orange', encerrado: 'badge-gray' };

  return (
    <div className="dash-container">
      <header className="dash-header">
        <div>
          <h2 className="dash-greeting">Olá, {usuario?.nome}! 👋</h2>
          <p className="dash-subtitle">Gerencie seus lotes</p>
        </div>
        <button className="dash-sair" onClick={() => { logout(); navigate('/'); }}>Sair</button>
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
              <div key={lote.id} className="dash-lote-card">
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
                <span className={`status-badge ${statusClass[lote.status]}`}>
                  {statusLabel[lote.status]}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
