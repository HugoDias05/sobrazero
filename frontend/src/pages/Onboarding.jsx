import { useNavigate } from 'react-router-dom';
import './Onboarding.css';

export default function Onboarding() {
  const navigate = useNavigate();

  return (
    <div className="onboarding-container">
      {/*
        ⚠️ IMAGEM PENDENTE — Onboarding
        Coloque uma foto de alimentos/vegetais frescos aqui.
        Caminho esperado: frontend/public/onboarding-bg.jpg
        Especificações: JPG ou PNG, mínimo 800x600px, orientação retrato.
        Para ativar: substitua o background-color pelo background-image abaixo:
        backgroundImage: 'url(/onboarding-bg.jpg)'
      */}
      <div className="onboarding-hero">
        <div className="onboarding-overlay" />
        <div className="onboarding-hero-content">
          <h1 className="onboarding-title">Alimentos de qualidade por preços acessíveis.</h1>
          <div className="onboarding-dots">
          </div>
        </div>
      </div>

      <div className="onboarding-panel">
        <p className="onboarding-desc">
          Encontre alimentos próximos do vencimento com grandes descontos e contribua para um consumo mais sustentável.
        </p>
        <button className="btn-primary" onClick={() => navigate('/cadastro')}>
          Começar
        </button>
        <p className="onboarding-login-link">
          Já tem uma conta?{' '}
          <span className="link" onClick={() => navigate('/login')}>Fazer Login</span>
        </p>
      </div>
    </div>
  );
}
