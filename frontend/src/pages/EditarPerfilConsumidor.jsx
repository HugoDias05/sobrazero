import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import './EditarPerfilConsumidor.css';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function EditarPerfilConsumidor() {
  const navigate = useNavigate();
  const { usuario, updateUsuario } = useAuth();
  const fileRef = useRef();
  const [form, setForm] = useState({ nome: '', email: '' });
  const [fotoAtual, setFotoAtual] = useState(null);
  const [novaFoto, setNovaFoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.get('/api/auth/me').then(data => {
      setForm({ nome: data.nome || '', email: data.email || '' });
      setFotoAtual(data.foto_url || null);
    }).catch(console.error);
  }, []);

  function handleFoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    setNovaFoto(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.nome.trim() || !form.email.trim()) {
      setToast({ message: 'Nome e e-mail são obrigatórios.', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('nome', form.nome);
      formData.append('email', form.email);
      if (novaFoto) formData.append('foto', novaFoto);

      const data = await api.putForm('/api/auth/perfil', formData);
      updateUsuario(data.token, data.usuario);
      setToast({ message: 'Perfil atualizado! ✅', type: 'success' });
      setTimeout(() => navigate('/perfil'), 1500);
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  const fotoSrc = preview || (fotoAtual ? `${BASE}${fotoAtual}` : null);
  const inicial = (form.nome || usuario?.nome || '?').charAt(0).toUpperCase();

  return (
    <div className="editar-perfil-container">
      <header className="editar-perfil-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <BackIcon />
        </button>
        <h2 className="auth-title">Editar Perfil</h2>
        <div style={{ width: 36 }} />
      </header>

      <div className="editar-perfil-avatar-section">
        <div className="editar-avatar-wrap" onClick={() => fileRef.current.click()}>
          {fotoSrc
            ? <img src={fotoSrc} alt="Foto de perfil" className="editar-avatar-img" />
            : <div className="editar-avatar-inicial">{inicial}</div>
          }
          <div className="editar-avatar-overlay">
            <CameraIcon />
          </div>
        </div>
        <p className="editar-avatar-hint">Toque para alterar a foto</p>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFoto}
        />
      </div>

      <form className="editar-perfil-form" onSubmit={handleSubmit}>
        <div className="input-group">
          <label>Nome completo</label>
          <input
            type="text"
            placeholder="Seu nome"
            value={form.nome}
            onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
            required
          />
        </div>

        <div className="input-group">
          <label>E-mail</label>
          <input
            type="email"
            placeholder="seu@email.com"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            required
          />
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Salvando...' : 'Salvar Alterações'}
        </button>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => navigate('/perfil/alterar-senha')}
        >
          Alterar Senha
        </button>
      </form>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

function BackIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" /></svg>;
}

function CameraIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M12 15.2c-1.77 0-3.2-1.43-3.2-3.2s1.43-3.2 3.2-3.2 3.2 1.43 3.2 3.2-1.43 3.2-3.2 3.2zM9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" /></svg>;
}
