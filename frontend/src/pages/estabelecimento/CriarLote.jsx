import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api';
import Toast from '../../components/Toast';
import './CriarLote.css';

export default function CriarLote() {
  const navigate = useNavigate();
  const fileRef = useRef();
  const [form, setForm] = useState({
    titulo: '',
    descricao: '',
    itens: '',
    preco: '',
    horario_limite: '',
    categoria: '',
  });
  const [imagem, setImagem] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  function handleImagem(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImagem(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.titulo || !form.itens || !form.preco || !form.horario_limite || !form.categoria) {
      setToast({ message: 'Preencha todos os campos obrigatórios.', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('titulo', form.titulo);
      formData.append('descricao', form.descricao);
      formData.append('itens', form.itens);
      formData.append('preco', form.preco);
      formData.append('horario_limite', form.horario_limite);
      formData.append('categoria', form.categoria);
      if (imagem) formData.append('imagem', imagem);

      await api.postForm('/api/lotes', formData);
      setToast({ message: 'Lote criado com sucesso! 🎉', type: 'success' });
      setTimeout(() => navigate('/estabelecimento/dashboard'), 1200);
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="criar-container">
      <header className="criar-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <BackIcon />
        </button>
        <h2 className="auth-title">Novo Lote</h2>
        <div style={{ width: 36 }} />
      </header>

      <form className="criar-form" onSubmit={handleSubmit}>
        <div
          className="upload-area"
          onClick={() => fileRef.current.click()}
        >
          {preview
            ? <img src={preview} alt="preview" className="upload-preview" />
            : (
              <div className="upload-placeholder">
                <CameraIcon />
                <span>Adicionar foto do lote</span>
              </div>
            )
          }
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleImagem}
          />
        </div>

        <div className="input-group">
          <label>Título do lote *</label>
          <input
            type="text"
            placeholder="Ex: Kit Padaria do Dia"
            value={form.titulo}
            onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))}
            required
          />
        </div>

        <div className="input-group">
          <label>Descrição</label>
          <textarea
            placeholder="Descreva o lote brevemente..."
            value={form.descricao}
            onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
            rows={3}
          />
        </div>

        <div className="input-group">
          <label>Itens do lote *</label>
          <textarea
            placeholder={"Um item por linha:\n10 pães\n3 salgados\n2 doces"}
            value={form.itens}
            onChange={e => setForm(f => ({ ...f, itens: e.target.value }))}
            rows={4}
            required
          />
        </div>

        <div className="input-group">
          <label>Categoria *</label>
          <select
            className="criar-select"
            value={form.categoria}
            onChange={e => setForm(f => ({ ...f, categoria: e.target.value }))}
            required
          >
            <option value="">Selecione a categoria</option>
            <option value="Padaria">Padaria</option>
            <option value="Hortifruti">Hortifruti</option>
            <option value="Mercado">Mercado</option>
            <option value="Restaurante">Restaurante</option>
            <option value="Outro">Outro</option>
          </select>
        </div>

        <div className="criar-row">
          <div className="input-group" style={{ flex: 1 }}>
            <label>Preço (R$) *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="12,90"
              value={form.preco}
              onChange={e => setForm(f => ({ ...f, preco: e.target.value }))}
              required
            />
          </div>
          <div className="input-group" style={{ flex: 1 }}>
            <label>Horário limite *</label>
            <input
              type="time"
              value={form.horario_limite}
              onChange={e => setForm(f => ({ ...f, horario_limite: e.target.value }))}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Publicando...' : 'Publicar Lote'}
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
  return <svg width="32" height="32" viewBox="0 0 24 24" fill="#9CA3AF"><path d="M12 15.2c-1.77 0-3.2-1.43-3.2-3.2s1.43-3.2 3.2-3.2 3.2 1.43 3.2 3.2-1.43 3.2-3.2 3.2zM9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" /></svg>;
}
