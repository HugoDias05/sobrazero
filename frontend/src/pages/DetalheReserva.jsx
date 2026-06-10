import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import Toast from '../components/Toast';
import './DetalheReserva.css';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function formatDate(str) {
  const d = new Date(str);
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
    + ' às '
    + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export default function DetalheReserva() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reserva, setReserva] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelando, setCancelando] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.get(`/api/reservas/${id}`)
      .then(setReserva)
      .catch(() => navigate('/perfil'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleCancelar() {
    if (!window.confirm('Tem certeza que deseja cancelar esta reserva?')) return;
    setCancelando(true);
    try {
      await api.del(`/api/reservas/${id}`);
      setToast({ message: 'Reserva cancelada.', type: 'success' });
      setTimeout(() => navigate('/perfil'), 1500);
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
      setCancelando(false);
    }
  }

  if (loading) return (
    <div className="detalhe-reserva-loading">
      <div className="spinner-green" />
    </div>
  );
  if (!reserva) return null;

  const { lote, estabelecimento } = reserva;
  let itens = [];
  try { itens = JSON.parse(lote.itens); } catch { itens = [lote.itens]; }

  return (
    <div className="detalhe-reserva-container">
      <header className="detalhe-reserva-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <BackIcon />
        </button>
        <h2 className="auth-title">Detalhe da Reserva</h2>
        <div style={{ width: 36 }} />
      </header>

      <div className="dr-lote-img">
        {lote.imagem_url
          ? <img src={`${BASE}${lote.imagem_url}`} alt={lote.titulo} />
          : <div className="dr-lote-img-placeholder">{lote.titulo.charAt(0)}</div>
        }
      </div>

      <div className="dr-body">
        <div className="dr-titulo-row">
          <h2 className="dr-titulo">{lote.titulo}</h2>
          <div className="dr-preco">R$ {Number(lote.preco).toFixed(2)}</div>
        </div>
        <span className={`dr-badge ${lote.status === 'encerrado' ? 'dr-badge-gray' : 'dr-badge-green'}`}>
          {lote.status === 'encerrado' ? 'Encerrado' : 'Reservado'}
        </span>

        <div className="dr-section">
          <h4 className="dr-section-title">Informações da reserva</h4>
          <div className="dr-info-list">
            <p>📅 <strong>Data da reserva:</strong> {formatDate(reserva.criado_em)}</p>
            <p>⏰ <strong>Horário limite de recolha:</strong> até as {lote.horario_limite}</p>
            <div>
              <p style={{ margin: '0 0 6px' }}>📦 <strong>Itens incluídos:</strong></p>
              <ul className="dr-itens">
                {itens.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          </div>
        </div>

        <div className="dr-section">
          <h4 className="dr-section-title">Estabelecimento</h4>
          <p
            className="dr-estab-nome"
            onClick={() => navigate(`/estabelecimento/${estabelecimento.id}`)}
          >
            {estabelecimento.nome}
          </p>
          {(estabelecimento.endereco || estabelecimento.bairro || estabelecimento.cidade) && (
            <p className="dr-estab-end">
              📍 {[estabelecimento.endereco, estabelecimento.bairro, estabelecimento.cidade].filter(Boolean).join(', ')}
            </p>
          )}
        </div>

        {lote.status !== 'encerrado' && (
          <button
            className="dr-cancelar-btn"
            onClick={handleCancelar}
            disabled={cancelando}
          >
            {cancelando ? 'Cancelando...' : 'Cancelar Reserva'}
          </button>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

function BackIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" /></svg>;
}
