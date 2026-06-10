import { useNavigate } from 'react-router-dom';
import './Onboarding.css';

export default function Onboarding() {
  const navigate = useNavigate();

  return (
    <div className="onboarding-container">
      <div className="onboarding-hero">
        <div className="onboarding-overlay" />
        <div className="onboarding-hero-content">
          <h1 className="onboarding-title">Alimentos de qualidade por preços acessíveis.</h1>
          <div className="onboarding-dots">
            <span className="dot active" />
            <span className="dot" />
            <span className="dot" />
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
