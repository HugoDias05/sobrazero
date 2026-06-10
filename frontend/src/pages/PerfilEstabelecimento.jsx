import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import './PerfilEstabelecimento.css';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function PerfilEstabelecimento() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [estab, setEstab] = useState(null);
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/api/estabelecimentos/${id}`),
      api.get(`/api/estabelecimentos/${id}/lotes`),
    ])
      .then(([e, l]) => { setEstab(e); setLotes(l); })
      .catch(() => navigate(-1))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="perfil-loading"><div className="spinner-green" /></div>;
  if (!estab) return null;

  return (
    <div className="perfil-container">
      <header className="perfil-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <BackIcon />
        </button>
        <h2 className="perfil-header-title">Estabelecimento</h2>
        <div style={{ width: 36 }} />
      </header>

      <div className="perfil-hero">
        <div className="perfil-foto-wrap">
          {estab.foto_url
            ? <img src={`${BASE}${estab.foto_url}`} alt={estab.nome} className="perfil-foto" />
            : <div className="perfil-foto-inicial">{estab.nome.charAt(0)}</div>
          }
        </div>
        <h3 className="perfil-nome">{estab.nome}</h3>
        {estab.categoria && (
          <span className="perfil-categoria-badge">{estab.categoria}</span>
        )}
        {(estab.endereco || estab.bairro || estab.cidade) && (
          <p className="perfil-endereco">
            📍 {[estab.endereco, estab.bairro, estab.cidade].filter(Boolean).join(', ')}
          </p>
        )}
      </div>

      {estab.descricao && (
        <div className="perfil-desc-section">
          <p className="perfil-desc">{estab.descricao}</p>
        </div>
      )}

      <div className="perfil-lotes-section">
        <h4 className="perfil-section-title">Lotes disponíveis</h4>
        {lotes.length === 0 ? (
          <p className="perfil-empty">
            Este estabelecimento não possui outros lotes disponíveis no momento.
          </p>
        ) : (
          <div className="lotes-grid">
            {lotes.map(lote => (
              <div
                key={lote.id}
                className="lote-card"
                onClick={() => navigate(`/lote/${lote.id}`)}
              >
                <div className="lote-img">
                  {lote.imagem_url
                    ? <img src={`${BASE}${lote.imagem_url}`} alt={lote.titulo} />
                    : <div className="lote-img-placeholder">{lote.titulo.charAt(0)}</div>
                  }
                </div>
                <div className="lote-card-info">
                  <p className="lote-card-title">{lote.titulo}</p>
                  <p className="lote-card-estab">{estab.nome}</p>
                  <div className="lote-card-bottom">
                    <span className="lote-card-price">R$ {Number(lote.preco).toFixed(2)}</span>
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
