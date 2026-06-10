import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import BottomNav from '../components/BottomNav';
import './Feed.css';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const CATEGORIAS = [
  { label: 'Padarias', emoji: '🥖', key: 'Padaria' },
  { label: 'Hortifruti', emoji: '🥦', key: 'Hortifruti' },
  { label: 'Mercados', emoji: '🛒', key: 'Mercado' },
  { label: 'Restaurantes', emoji: '🍽️', key: 'Restaurante' },
];

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return (R * 2 * Math.asin(Math.sqrt(a))).toFixed(1);
}

export default function Feed() {
  const navigate = useNavigate();
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState(null);
  const [userCoords, setUserCoords] = useState(null);
  const [localizacao, setLocalizacao] = useState('Localização Atual');
  const [showLocModal, setShowLocModal] = useState(false);
  const [locInput, setLocInput] = useState('');

  useEffect(() => {
    api.get('/api/lotes')
      .then(setLotes)
      .catch(console.error)
      .finally(() => setLoading(false));

    const saved = localStorage.getItem('sobrazero_localizacao');
    if (saved) {
      setLocalizacao(saved);
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          setUserCoords({ lat: latitude, lon: longitude });
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
              { headers: { 'Accept-Language': 'pt-BR' } }
            );
            const data = await res.json();
            const addr = data.address || {};
            const display = [addr.suburb || addr.neighbourhood || addr.quarter, addr.city || addr.town]
              .filter(Boolean).join(', ');
            setLocalizacao(display || 'Localização atual');
          } catch {
            setLocalizacao('Localização atual');
          }
        },
        () => setShowLocModal(true)
      );
    }
  }, []);

  const lotesFiltrados = lotes.filter(lote => {
    const matchBusca = !busca || lote.titulo.toLowerCase().includes(busca.toLowerCase());
    const matchCategoria = !categoriaAtiva || lote.categoria === categoriaAtiva;
    return matchBusca && matchCategoria;
  });

  function calcDist(lote) {
    if (!userCoords || !lote.latitude || !lote.longitude) return '— km';
    return `${haversine(userCoords.lat, userCoords.lon, lote.latitude, lote.longitude)} km`;
  }

  function handleConfirmarLoc() {
    if (locInput.trim()) {
      setLocalizacao(locInput.trim());
      localStorage.setItem('sobrazero_localizacao', locInput.trim());
    }
    setShowLocModal(false);
  }

  function handleToggleCategoria(key) {
    setCategoriaAtiva(old => old === key ? null : key);
  }

  return (
    <div className="feed-container">
      <header className="feed-header">
        <div className="feed-location">
          <div className="feed-location-row">
            <PinIcon />
            <span className="feed-location-label">Localização Atual</span>
          </div>
          <div
            className="feed-location-addr"
            onClick={() => setShowLocModal(true)}
            style={{ cursor: 'pointer' }}
          >
            {localizacao} <ChevronIcon />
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
          <input
            type="text"
            placeholder="Buscar lotes..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />
        </div>
        <button className="filter-btn"><FilterIcon /></button>
      </div>

      <div className="feed-banner">
        <div className="banner-text">
          <p className="banner-subtitle">Sustentabilidade</p>
          <h3 className="banner-title">Evite desperdício.<br />Economize até 70%.</h3>
          <button className="banner-btn" onClick={() => {}}>Ver Lotes</button>
        </div>
        <img
          src="/banner-frutas.png"
          alt="Cesta de frutas"
          className="banner-img"
        />
      </div>

      <div className="feed-section">
        <h4 className="section-title">Categorias</h4>
        {/*
          ⚠️ IMAGEM PENDENTE — Categoria: Padarias
          Caminho esperado: frontend/public/categorias/padarias.jpg
          Substitua o emoji pelo <img src="/categorias/padarias.jpg" />
          Repita o padrão para: hortifruti.jpg, mercados.jpg, restaurantes.jpg
        */}
        <div className="categorias-scroll">
          {CATEGORIAS.map(c => (
            <div
              key={c.label}
              className={`categoria-item${categoriaAtiva === c.key ? ' categoria-ativa' : ''}`}
              onClick={() => handleToggleCategoria(c.key)}
            >
              <div className="categoria-icon">{c.emoji}</div>
              <span>{c.label}</span>
            </div>
          ))}
        </div>
        {categoriaAtiva && (
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button className="ver-todos-btn" onClick={() => setCategoriaAtiva(null)}>
              Ver todos
            </button>
            <button
              className="ver-todos-btn"
              onClick={() => navigate(`/lotes?categoria=${categoriaAtiva}`)}
            >
              Ver página completa
            </button>
          </div>
        )}
      </div>

      <div className="feed-section">
        <div className="section-row">
          <h4 className="section-title">Lotes disponíveis</h4>
          <span className="section-link" onClick={() => navigate('/lotes')}>
            Ver todos
          </span>
        </div>

        {loading ? (
          <div className="lotes-grid">
            {[1, 2, 3, 4].map(i => <div key={i} className="lote-skeleton" />)}
          </div>
        ) : lotesFiltrados.length === 0 ? (
          <div className="empty-search">
            <span>🔍</span>
            <p>
              {busca
                ? `Nenhum lote encontrado para "${busca}"`
                : 'Nenhum lote disponível no momento.'}
            </p>
          </div>
        ) : (
          <div className="lotes-grid">
            {lotesFiltrados.map(lote => (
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
                    <span className="lote-card-dist">{calcDist(lote)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showLocModal && (
        <div className="loc-modal-overlay" onClick={() => setShowLocModal(false)}>
          <div className="loc-modal" onClick={e => e.stopPropagation()}>
            <h4>Sua localização</h4>
            <p>Digite seu bairro ou cidade de referência</p>
            <input
              type="text"
              placeholder="Ex: Boa Vista, Recife"
              value={locInput}
              onChange={e => setLocInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleConfirmarLoc()}
              autoFocus
            />
            <div className="loc-modal-btns">
              <button onClick={() => setShowLocModal(false)}>Cancelar</button>
              <button className="loc-btn-confirmar" onClick={handleConfirmarLoc}>Confirmar</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ height: 80 }} />
      <BottomNav />
    </div>
  );
}

function PinIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="#22C55E"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" /></svg>;
}

function ChevronIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" /></svg>;
}

function BellIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" /></svg>;
}

function SearchIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="#9CA3AF"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" /></svg>;
}

function FilterIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z" /></svg>;
}
