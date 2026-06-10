import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import Toast from '../components/Toast';
import './DetalheLote.css';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function DetalheLote() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lote, setLote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reservando, setReservando] = useState(false);
  const [reservado, setReservado] = useState(false);
  const [favoritado, setFavoritado] = useState(false);
  const [receita, setReceita] = useState(null);
  const [receitaLoading, setReceitaLoading] = useState(false);
  const [receitaErro, setReceitaErro] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.get(`/api/lotes/${id}`)
      .then(data => {
        setLote(data);
        if (data.status === 'reservado') setReservado(true);
        buscarReceita(data);
      })
      .catch(() => navigate('/feed'))
      .finally(() => setLoading(false));
  }, [id]);

  async function buscarReceita(data) {
    setReceitaLoading(true);
    setReceitaErro(false);
    try {
      let itens;
      try { itens = JSON.parse(data.itens); } catch { itens = [data.itens]; }
      const result = await api.post('/api/ai/receita', { itens, titulo_lote: data.titulo });
      setReceita(result);
    } catch {
      setReceitaErro(true);
    } finally {
      setReceitaLoading(false);
    }
  }

  async function handleReservar() {
    setReservando(true);
    try {
      await api.post(`/api/lotes/${id}/reservar`);
      setReservado(true);
      setToast({ message: 'Lote reservado com sucesso! 🎉', type: 'success' });
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    } finally {
      setReservando(false);
    }
  }

  async function handleFavoritar() {
    try {
      const data = await api.post(`/api/lotes/${id}/favoritar`);
      setFavoritado(data.favoritado);
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    }
  }

  if (loading) return <div className="detalhe-loading"><div className="spinner" /></div>;
  if (!lote) return null;

  let itens = [];
  try { itens = JSON.parse(lote.itens); } catch { itens = [lote.itens]; }

  return (
    <div className="detalhe-container">
      <div className="detalhe-hero">
        {lote.imagem_url
          ? <img src={`${BASE}${lote.imagem_url}`} alt={lote.titulo} className="detalhe-img" />
          : <div className="detalhe-img-placeholder">{lote.titulo.charAt(0)}</div>
        }
        <div className="detalhe-hero-overlay" />
        <button className="detalhe-back-btn" onClick={() => navigate(-1)}>
          <BackIcon />
        </button>
        <div className="detalhe-dots">
          <span className="dot active" /><span className="dot" /><span className="dot" />
        </div>
      </div>

      <div className="detalhe-panel">
        <div className="detalhe-panel-top">
          <h1 className="detalhe-titulo">{lote.titulo}</h1>
          <div className="detalhe-preco">
            <span className="preco-currency">R$</span>
            <span className="preco-valor">{Number(lote.preco).toFixed(2).replace('.', ',')}</span>
          </div>
        </div>

        <div className="detalhe-itens-section">
          <p className="itens-label">Contém aproximadamente:</p>
          <ul className="itens-list">
            {itens.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="detalhe-estab">
          <div>
            <p className="estab-nome">
              <span
                className="estab-nome-link"
                onClick={() => navigate(`/estabelecimento/${lote.estabelecimento_id}`)}
              >
                {lote.nome_estabelecimento}
              </span>
            </p>
            <p className="estab-horario">Recolha até {lote.horario_limite}</p>
          </div>
          <span className="estab-dist">1.0 km</span>
        </div>

        {lote.descricao && (
          <p className="detalhe-descricao">{lote.descricao}</p>
        )}

        <div className="chef-section">
          <h3 className="chef-title">Chef Inteligente ✨</h3>
          {receitaLoading && (
            <div className="chef-loading">
              <div className="spinner-small" />
              <p>Chef Inteligente preparando sua receita...</p>
            </div>
          )}
          {!receitaLoading && receitaErro && (
            <p className="chef-erro">Chef Inteligente indisponível no momento.</p>
          )}
          {!receitaLoading && receita && (
            <div className="chef-card">
              <div className="chef-card-header">
                <span className="chef-emoji">{receita.emoji}</span>
                <h4 className="chef-nome">{receita.nome_receita}</h4>
              </div>
              <p className="chef-desc">{receita.descricao}</p>
              <p className="chef-tempo">⏱ Tempo estimado: {receita.tempo_estimado}</p>
            </div>
          )}
        </div>
      </div>

      <div className="detalhe-footer">
        <button
          className={`fav-btn ${favoritado ? 'favoritado' : ''}`}
          onClick={handleFavoritar}
        >
          <BookmarkIcon />
        </button>
        <button
          className="btn-primary reservar-btn"
          onClick={handleReservar}
          disabled={reservado || reservando}
        >
          {reservado ? 'Reservado ✓' : reservando ? 'Reservando...' : 'Reservar'}
        </button>
      </div>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}

function BackIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" /></svg>;
}

function BookmarkIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" /></svg>;
}
