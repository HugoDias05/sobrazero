import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import Toast from '../components/Toast';
import './Auth.css';

export default function AlterarSenha() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ senha_atual: '', nova_senha: '', confirmar: '' });
  const [show, setShow] = useState({ atual: false, nova: false, confirmar: false });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.nova_senha !== form.confirmar) {
      setToast({ message: 'As novas senhas não coincidem.', type: 'error' });
      return;
    }
    if (form.nova_senha.length < 6) {
      setToast({ message: 'A nova senha deve ter pelo menos 6 caracteres.', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      await api.put('/api/auth/senha', { senha_atual: form.senha_atual, nova_senha: form.nova_senha });
      setToast({ message: 'Senha atualizada com sucesso! ✅', type: 'success' });
      setTimeout(() => navigate(-1), 1500);
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <header className="auth-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <BackIcon />
        </button>
        <h2 className="auth-title">Alterar Senha</h2>
        <div style={{ width: 36 }} />
      </header>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="input-group">
          <label>Senha atual</label>
          <div className="input-password">
            <input
              type={show.atual ? 'text' : 'password'}
              placeholder="Sua senha atual"
              value={form.senha_atual}
              onChange={e => setForm(f => ({ ...f, senha_atual: e.target.value }))}
              required
            />
            <button type="button" className="eye-btn" onClick={() => setShow(s => ({ ...s, atual: !s.atual }))}>
              {show.atual ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </div>

        <div className="input-group">
          <label>Nova senha</label>
          <div className="input-password">
            <input
              type={show.nova ? 'text' : 'password'}
              placeholder="Nova senha (mín. 6 caracteres)"
              value={form.nova_senha}
              onChange={e => setForm(f => ({ ...f, nova_senha: e.target.value }))}
              required
            />
            <button type="button" className="eye-btn" onClick={() => setShow(s => ({ ...s, nova: !s.nova }))}>
              {show.nova ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </div>

        <div className="input-group">
          <label>Confirmar nova senha</label>
          <div className="input-password">
            <input
              type={show.confirmar ? 'text' : 'password'}
              placeholder="Repita a nova senha"
              value={form.confirmar}
              onChange={e => setForm(f => ({ ...f, confirmar: e.target.value }))}
              required
            />
            <button type="button" className="eye-btn" onClick={() => setShow(s => ({ ...s, confirmar: !s.confirmar }))}>
              {show.confirmar ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Salvando...' : 'Salvar Nova Senha'}
        </button>
      </form>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

function BackIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" /></svg>;
}

function EyeIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" /></svg>;
}

function EyeOffIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z" /></svg>;
}
