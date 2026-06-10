import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import './TodosLotes.css';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const CATEGORIAS = [
  { label: 'Padarias', key: 'Padaria' },
  { label: 'Hortifruti', key: 'Hortifruti' },
  { label: 'Mercados', key: 'Mercado' },
  { label: 'Restaurantes', key: 'Restaurante' },
];

export default function TodosLotes() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState(searchParams.get('categoria') || null);

  useEffect(() => {
    api.get('/api/lotes')
      .then(setLotes)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const lotesFiltrados = lotes.filter(lote => {
    const matchBusca = !busca || lote.titulo.toLowerCase().includes(busca.toLowerCase());
    const matchCat = !categoriaAtiva || lote.categoria === categoriaAtiva;
    return matchBusca && matchCat;
  });

  return (
    <div className="todos-lotes-container">
      <header className="todos-lotes-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <BackIcon />
        </button>
        <div>
          <h2 className="todos-lotes-title">Todos os Lotes</h2>
          <p className="todos-lotes-count">{lotesFiltrados.length} lote{lotesFiltrados.length !== 1 ? 's' : ''} disponíve{lotesFiltrados.length !== 1 ? 'is' : 'l'}</p>
        </div>
        <div style={{ width: 36 }} />
      </header>

      <div className="todos-lotes-search-row">
        <div className="feed-search">
          <SearchIcon />
          <input
            type="text"
            placeholder="Buscar lotes..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />
        </div>
      </div>

      <div className="todos-lotes-cats">
        <button
          className={`cat-pill ${!categoriaAtiva ? 'cat-pill-ativa' : ''}`}
          onClick={() => setCategoriaAtiva(null)}
        >
          Todos
        </button>
        {CATEGORIAS.map(c => (
          <button
            key={c.key}
            className={`cat-pill ${categoriaAtiva === c.key ? 'cat-pill-ativa' : ''}`}
            onClick={() => setCategoriaAtiva(old => old === c.key ? null : c.key)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="todos-lotes-content">
        {loading ? (
          <div className="lotes-grid">
            {[1, 2, 3, 4].map(i => <div key={i} className="lote-skeleton" />)}
          </div>
        ) : lotesFiltrados.length === 0 ? (
          <div className="todos-lotes-empty">
            <span>🔍</span>
            <p>{busca ? `Nenhum lote encontrado para "${busca}"` : 'Nenhum lote disponível no momento.'}</p>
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
                    {lote.categoria && (
                      <span className="lote-card-cat">{lote.categoria}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BackIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" /></svg>;
}

function SearchIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="#9CA3AF"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" /></svg>;
}
