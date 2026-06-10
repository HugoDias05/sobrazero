import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/Toast';
import './EditarPerfilEstabelecimento.css';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function EditarPerfilEstabelecimento() {
  const navigate = useNavigate();
  const { updateUsuario } = useAuth();
  const fileRef = useRef();
  const [form, setForm] = useState({
    nome: '', email: '', descricao: '', categoria: '',
    endereco: '', bairro: '', cidade: '',
    latitude: null, longitude: null,
  });
  const [fotoAtual, setFotoAtual] = useState(null);
  const [novaFoto, setNovaFoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.get('/api/auth/me').then(data => {
      setForm({
        nome: data.nome || '',
        email: data.email || '',
        descricao: data.descricao || '',
        categoria: data.categoria || '',
        endereco: data.endereco || '',
        bairro: data.bairro || '',
        cidade: data.cidade || '',
        latitude: null,
        longitude: null,
      });
      setFotoAtual(data.foto_url || null);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  function handleFoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    setNovaFoto(file);
    setPreview(URL.createObjectURL(file));
  }

  function handleGeolocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      pos => {
        setForm(f => ({ ...f, latitude: pos.coords.latitude, longitude: pos.coords.longitude }));
        setToast({ message: 'Localização obtida!', type: 'success' });
      },
      () => {}
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSalvando(true);
    try {
      const formData = new FormData();
      formData.append('nome', form.nome);
      formData.append('email', form.email);
      formData.append('descricao', form.descricao);
      formData.append('categoria', form.categoria);
      formData.append('endereco', form.endereco);
      formData.append('bairro', form.bairro);
      formData.append('cidade', form.cidade);
      if (form.latitude != null) formData.append('latitude', form.latitude);
      if (form.longitude != null) formData.append('longitude', form.longitude);
      if (novaFoto) formData.append('foto', novaFoto);

      const data = await api.putForm('/api/auth/perfil', formData);
      updateUsuario(data.token, data.usuario);
      setToast({ message: 'Perfil atualizado! ✅', type: 'success' });
      setTimeout(() => navigate('/estabelecimento/dashboard'), 1500);
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    } finally {
      setSalvando(false);
    }
  }

  const fotoSrc = preview || (fotoAtual ? `${BASE}${fotoAtual}` : null);
  const inicial = (form.nome || '?').charAt(0).toUpperCase();

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div className="spinner-green" />
    </div>
  );

  return (
    <div className="editar-estab-container">
      <header className="editar-estab-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <BackIcon />
        </button>
        <h2 className="auth-title">Editar Perfil</h2>
        <div style={{ width: 36 }} />
      </header>

      <div className="editar-estab-avatar-section">
        <div className="editar-avatar-wrap" onClick={() => fileRef.current.click()}>
          {fotoSrc
            ? <img src={fotoSrc} alt="Foto" className="editar-avatar-img" />
            : <div className="editar-avatar-inicial">{inicial}</div>
          }
          <div className="editar-avatar-overlay"><CameraIcon /></div>
        </div>
        <p className="editar-avatar-hint">Toque para alterar a foto</p>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFoto} />
      </div>

      <form className="editar-estab-form" onSubmit={handleSubmit}>
        <div className="input-group">
          <label>Nome do estabelecimento</label>
          <input
            type="text"
            value={form.nome}
            onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
            required
          />
        </div>

        <div className="input-group">
          <label>E-mail</label>
          <input
            type="email"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            required
          />
        </div>

        <div className="input-group">
          <label>Descrição</label>
          <textarea
            className="auth-textarea"
            placeholder="Conte sobre o seu estabelecimento..."
            value={form.descricao}
            onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
            rows={3}
          />
        </div>

        <div className="input-group">
          <label>Categoria</label>
          <select
            className="auth-select"
            value={form.categoria}
            onChange={e => setForm(f => ({ ...f, categoria: e.target.value }))}
          >
            <option value="">Selecione uma categoria</option>
            <option value="Padaria">Padaria</option>
            <option value="Hortifruti">Hortifruti</option>
            <option value="Mercado">Mercado</option>
            <option value="Restaurante">Restaurante</option>
            <option value="Outro">Outro</option>
          </select>
        </div>

        <div className="input-group">
          <label>Endereço</label>
          <input
            type="text"
            placeholder="Ex: Rua da Aurora, 452"
            value={form.endereco}
            onChange={e => setForm(f => ({ ...f, endereco: e.target.value }))}
          />
        </div>

        <div className="auth-row">
          <div className="input-group" style={{ flex: 1 }}>
            <label>Bairro</label>
            <input
              type="text"
              placeholder="Ex: Boa Vista"
              value={form.bairro}
              onChange={e => setForm(f => ({ ...f, bairro: e.target.value }))}
            />
          </div>
          <div className="input-group" style={{ flex: 1 }}>
            <label>Cidade</label>
            <input
              type="text"
              placeholder="Recife"
              value={form.cidade}
              onChange={e => setForm(f => ({ ...f, cidade: e.target.value }))}
            />
          </div>
        </div>

        <button type="button" className="geo-btn" onClick={handleGeolocation}>
          📍 Usar minha localização atual
          {form.latitude && <span className="geo-ok"> ✓</span>}
        </button>

        <button type="submit" className="btn-primary" disabled={salvando}>
          {salvando ? 'Salvando...' : 'Salvar Alterações'}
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
