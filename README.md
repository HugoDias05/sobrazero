# SobraZero — MVP

App que conecta estabelecimentos com excedente de produção a consumidores, reduzindo o desperdício alimentar.

## Como rodar localmente

### Pré-requisitos
- Node.js 22+ (recomendado: v24)
- npm

---

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edite o .env e adicione sua DEEPSEEK_API_KEY
npm install
npm run dev
# Servidor rodando em http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# App rodando em http://localhost:5173
```

---

## Credenciais de teste

| Tipo | Email | Senha |
|---|---|---|
| Estabelecimento | padaria@sobrazero.com | 123456 |
| Consumidor | consumidor@sobrazero.com | 123456 |

---

## Stack

- **Frontend:** React.js + Vite
- **Backend:** Node.js + Express
- **Banco de dados:** SQLite (via `node:sqlite` — nativo do Node.js 22+)
- **IA:** DeepSeek API (compatível com OpenAI SDK)
- **Autenticação:** JWT + bcrypt
