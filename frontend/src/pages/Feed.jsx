import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';
import './Feed.css';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const CATEGORIAS = [
  { label: 'Padarias', emoji: '🥖' },
  { label: 'Hortifruti', emoji: '🥦' },
  { label: 'Mercados', emoji: '🛒' },
  { label: 'Restaurantes', emoji: '🍽️' },
];

export default function Feed() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/lotes')
      .then(setLotes)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="feed-container">
      <header className="feed-header">
        <div className="feed-location">
          <div className="feed-location-row">
            <PinIcon />
            <span className="feed-location-label">Localização Atual</span>
          </div>
          <div className="feed-location-addr">
            Lisboa, Portugal <ChevronIcon />
          </div>
        </div>
        <button className="notification-btn">
          <BellIcon />
          <span className="notif-badge" />
        </button>
      </header>

      <div className="feed-search-row">
        <div className="feed-search">
          <SearchIcon />
          <input type="text" placeholder="Buscar lotes..." readOnly />
        </div>
        <button className="filter-btn"><FilterIcon /></button>
      </div>

      <div className="feed-banner">
        <div className="banner-text">
          <p className="banner-subtitle">Sustentabilidade</p>
          <h3 className="banner-title">Evite desperdício.<br />Economize até 70%.</h3>
          <button className="banner-btn" onClick={() => {}}>Ver Lotes</button>
        </div>
        <div className="banner-emoji">🥗</div>
      </div>

      <div className="feed-section">
        <h4 className="section-title">Categorias</h4>
        <div className="categorias-scroll">
          {CATEGORIAS.map(c => (
            <div key={c.label} className="categoria-item">
              <div className="categoria-icon">{c.emoji}</div>
              <span>{c.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="feed-section">
        <div className="section-row">
          <h4 className="section-title">Lotes disponíveis</h4>
          <span className="section-link">Ver todos</span>
        </div>

        {loading ? (
          <div className="lotes-grid">
            {[1, 2, 3, 4].map(i => <div key={i} className="lote-skeleton" />)}
          </div>
        ) : lotes.length === 0 ? (
          <p className="empty-msg">Nenhum lote disponível no momento.</p>
        ) : (
          <div className="lotes-grid">
            {lotes.map(lote => (
              <div key={lote.id} className="lote-card" onClick={() => navigate(`/lote/${lote.id}`)}>
                <div className="lote-img">
                  {lote.imagem_url
                    ? <img src={`${BASE}${lote.imagem_url}`} alt={lote.titulo} />
                    : <div className="lote-img-placeholder">{lote.titulo.charAt(0)}</div>
                  }
                </div>
                <div className="lote-card-info">
                  <p className="lote-card-title">{lote.titulo}</p>
                  <p className="lote-card-estab">{lote.nome_estabelecimento}</p>
                  <div className="lote-card-bottom">
                    <span className="lote-card-price">R$ {Number(lote.preco).toFixed(2)}</span>
                    <span className="lote-card-dist">1.0 km</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ height: 80 }} />
      <BottomNav />
    </div>
  );
}

function PinIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="#22C55E"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>;
}

function ChevronIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/></svg>;
}

function BellIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>;
}

function SearchIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="#9CA3AF"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>;
}

function FilterIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z"/></svg>;
}
