import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import BottomNav from '../components/BottomNav';
import Toast from '../components/Toast';
import './Favoritos.css';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Favoritos() {
  const navigate = useNavigate();
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.get('/api/lotes/favoritos/meus')
      .then(setLotes)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleReservar(id) {
    try {
      await api.post(`/api/lotes/${id}/reservar`);
      setToast({ message: 'Lote reservado com sucesso! 🎉', type: 'success' });
      setLotes(ls => ls.map(l => l.id === id ? { ...l, status: 'reservado' } : l));
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    }
  }

  async function handleDesfavoritar(id) {
    try {
      await api.post(`/api/lotes/${id}/favoritar`);
      setLotes(ls => ls.filter(l => l.id !== id));
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    }
  }

  return (
    <div className="favs-container">
      <header className="favs-header">
        <h2 className="favs-title">Favoritos</h2>
      </header>

      <div className="favs-content">
        {loading ? (
          <div className="favs-loading">
            {[1, 2, 3].map(i => <div key={i} className="fav-skeleton" />)}
          </div>
        ) : lotes.length === 0 ? (
          <div className="favs-empty">
            <span className="favs-empty-icon">🔖</span>
            <p>Nenhum favorito ainda</p>
            <span>Os lotes que você salvar aparecem aqui</span>
          </div>
        ) : (
          <div className="favs-list">
            {lotes.map(lote => (
              <div key={lote.id} className="fav-card">
                <div className="fav-img" onClick={() => navigate(`/lote/${lote.id}`)}>
                  {lote.imagem_url
                    ? <img src={`${BASE}${lote.imagem_url}`} alt={lote.titulo} />
                    : <div className="fav-img-placeholder">{lote.titulo.charAt(0)}</div>
                  }
                </div>
                <div className="fav-info" onClick={() => navigate(`/lote/${lote.id}`)}>
                  <p className="fav-titulo">{lote.titulo}</p>
                  <p className="fav-estab">{lote.nome_estabelecimento}</p>
                  <div className="fav-preco">
                    <span>R$</span>
                    <strong>{Number(lote.preco).toFixed(2)}</strong>
                  </div>
                </div>
                <div className="fav-actions">
                  <button
                    className="fav-reservar-btn"
                    disabled={lote.status !== 'disponivel'}
                    onClick={() => handleReservar(lote.id)}
                  >
                    {lote.status === 'disponivel' ? 'Reservar' : 'Reservado'}
                  </button>
                  <button className="fav-bm-btn" onClick={() => handleDesfavoritar(lote.id)}>
                    <BookmarkFillIcon />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ height: 80 }} />
      <BottomNav />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

function BookmarkFillIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/></svg>;
}
