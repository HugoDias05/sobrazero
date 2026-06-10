<div align="center">

# 🌿 SobraZero

**Plataforma digital de redução do desperdício alimentar**

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=flat&logo=sqlite&logoColor=white)
![Jest](https://img.shields.io/badge/Testes-Jest-C21325?style=flat&logo=jest&logoColor=white)
![License](https://img.shields.io/badge/Licença-MIT-green?style=flat)

> Conectamos estabelecimentos com excedente de produção a consumidores que podem adquirir esses alimentos por um preço reduzido — evitando o desperdício e promovendo o consumo consciente.

</div>

---

## 📋 Índice

- [Sobre o Projeto](#-sobre-o-projeto)
- [Como Funciona](#-como-funciona)
- [Stack Tecnológica](#️-stack-tecnológica)
- [Arquitetura](#️-arquitetura)
- [Banco de Dados](#️-banco-de-dados)
- [Módulo de IA — Chef Inteligente](#-módulo-de-ia--chef-inteligente)
- [Como Rodar Localmente](#-como-rodar-localmente)
- [Testes de Software](#-testes-de-software)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Credenciais de Teste](#-credenciais-de-teste)
- [Perguntas Frequentes](#-perguntas-frequentes)

---

## 🎯 Sobre o Projeto

O **SobraZero** nasceu de um problema real: toneladas de alimentos em perfeito estado são descartadas todos os dias por padarias, mercados e restaurantes simplesmente porque não foram vendidos.

A plataforma resolve isso criando uma **ponte digital** entre dois lados:

| Quem anuncia | Quem consome |
|---|---|
| Padarias, mercados, restaurantes | Consumidores individuais |
| Publicam "lotes" de alimentos com desconto | Reservam e retiram no estabelecimento |
| Gerenciam estoque excedente | Economizam e contribuem com o meio ambiente |

### 🏆 Diferenciais

- **Chef Inteligente** — ao abrir qualquer lote, a IA gera automaticamente uma receita com os ingredientes daquele lote, incentivando o aproveitamento total dos alimentos
- **Geolocalização** — o consumidor vê a distância real até cada estabelecimento
- **Dois perfis** — interface completamente diferente para Estabelecimento e Consumidor
- **Zero desperdício de código** — suíte de 53 casos de teste automatizados garantindo a qualidade do sistema

---

## 🔄 Como Funciona

### Fluxo do Estabelecimento
```
Cadastro → Login → Dashboard → Criar Lote (foto + itens + preço + horário) → Gerenciar reservas
```

### Fluxo do Consumidor
```
Cadastro → Login → Feed → Filtrar por categoria → Abrir lote → Ver receita da IA → Reservar → Retirar
```

### Fluxo do Chef Inteligente (IA)
```
Consumidor abre lote → Sistema envia itens para DeepSeek API → IA retorna receita em JSON → Interface exibe automaticamente
```
> **Não requer nenhuma ação do usuário** — a receita aparece sozinha ao abrir o lote.

---

## 🛠️ Stack Tecnológica

### Por que cada tecnologia foi escolhida?

| Camada | Tecnologia | Por que escolhemos |
|---|---|---|
| **Frontend** | React.js + Vite | Biblioteca mais usada no mercado; componentes reutilizáveis; build rápido com Vite |
| **Backend** | Node.js + Express | Mesma linguagem no front e no back (JavaScript); servidor leve e rápido de configurar |
| **Banco de Dados** | SQLite | Arquivo único, zero configuração de servidor — ideal para MVP e demonstrações locais |
| **Autenticação** | JWT + bcrypt | JWT = sessão sem estado (stateless), escalável; bcrypt = padrão da indústria para hash de senha |
| **IA** | DeepSeek API | Compatível com o padrão OpenAI; custo reduzido; modelo `deepseek-chat` com ótima qualidade |
| **Testes** | Jest + Supertest | Jest é o framework de testes mais popular para Node.js; Supertest simula chamadas HTTP reais |

### O que é cada tecnologia (explicação simples)

**React.js** — biblioteca JavaScript para construir interfaces de usuário. Em vez de recarregar a página toda vez que algo muda, o React atualiza só o que precisa.

**Node.js** — permite rodar JavaScript no servidor (fora do navegador). É o motor que processa as requisições do aplicativo.

**Express** — "esqueleto" que fica em cima do Node.js e facilita criar rotas de API (ex: `/api/lotes`, `/api/auth/login`).

**SQLite** — banco de dados que fica num arquivo só (`.db`). Não precisa instalar nenhum servidor separado. Perfeito para desenvolvimento local.

**JWT (JSON Web Token)** — um "crachá digital" gerado no login. O usuário guarda esse crachá e o envia em toda requisição que precisa de autenticação. O servidor valida o crachá sem precisar consultar o banco.

**bcrypt** — algoritmo que transforma uma senha em um hash irreversível. Mesmo que o banco vaze, as senhas não ficam expostas.

**DeepSeek API** — serviço de inteligência artificial. Enviamos um prompt com os itens do lote e a IA retorna uma receita estruturada em JSON.

---

## 🏗️ Arquitetura

O SobraZero segue uma arquitetura **cliente-servidor desacoplada**:

```
┌─────────────────────────────────────────────────────────────┐
│                        USUÁRIO                               │
│                  (Navegador Web)                             │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/JSON
┌────────────────────────▼────────────────────────────────────┐
│                   FRONTEND (React)                           │
│              http://localhost:5173                           │
│  • Onboarding • Login • Cadastro • Feed • Perfil            │
│  • Dashboard Estabelecimento • Chef Inteligente              │
└────────────────────────┬────────────────────────────────────┘
                         │ REST API (JSON)
┌────────────────────────▼────────────────────────────────────┐
│                  BACKEND (Node + Express)                    │
│              http://localhost:3001                           │
│  /api/auth    /api/lotes    /api/reservas    /api/ai        │
└───────────┬───────────────────────────┬─────────────────────┘
            │                           │
┌───────────▼──────────┐   ┌────────────▼────────────────────┐
│   SQLite Database    │   │        DeepSeek API              │
│   sobrazero.db       │   │  (Geração de receitas com IA)    │
└──────────────────────┘   └─────────────────────────────────┘
```

### O que é uma API REST?

API REST é um conjunto de regras para comunicação entre sistemas via HTTP. Cada "rota" representa uma ação:

| Método HTTP | Ação | Exemplo no SobraZero |
|---|---|---|
| `GET` | Buscar dados | `GET /api/lotes` → lista todos os lotes |
| `POST` | Criar dados | `POST /api/auth/login` → autentica o usuário |
| `PUT` | Atualizar dados | `PUT /api/lotes/:id` → edita um lote |
| `DELETE` | Remover dados | `DELETE /api/reservas/:id` → cancela reserva |

### Como funciona a autenticação JWT?

```
1. Usuário faz login com email + senha
2. Backend valida a senha com bcrypt.compare()
3. Backend gera um token JWT assinado com uma chave secreta
4. Frontend guarda o token no localStorage
5. Em toda requisição protegida, Frontend envia: Authorization: Bearer <token>
6. Backend valida o token e identifica o usuário — sem consultar o banco
```

---

## 🗄️ Banco de Dados

O SobraZero usa **SQLite** com 4 tabelas principais:

```
usuarios ──────────────────── lotes
    │                           │
    │ (estabelecimento_id)       │
    │                           │
    └──── reservas ─────────────┘
              │
              └── favoritos
```

### Descrição das Tabelas

**`usuarios`** — armazena todos os usuários do sistema
- Coluna `tipo` determina se é `consumidor` ou `estabelecimento`
- Senha armazenada como hash bcrypt (nunca em texto puro)
- Inclui dados de localização (`latitude`, `longitude`) para o cálculo de distância

**`lotes`** — os "produtos" publicados pelos estabelecimentos
- Campo `itens` armazena um JSON array com a lista de itens
- Campo `status` pode ser: `disponivel`, `reservado` ou `encerrado`
- Soft delete: lotes nunca são deletados do banco, apenas marcados como `encerrado`

**`reservas`** — relacionamento entre consumidor e lote
- Quando uma reserva é criada, o `status` do lote muda para `reservado`
- Quando cancelada, o `status` volta para `disponivel`

**`favoritos`** — lotes salvos pelo consumidor
- Restrição `UNIQUE(lote_id, consumidor_id)` impede duplicatas
- A rota usa toggle: se já existe, remove; se não existe, cria

---

## 🤖 Módulo de IA — Chef Inteligente

### Como foi implementado

O Chef Inteligente usa a **DeepSeek API** (compatível com o padrão OpenAI) para gerar receitas automaticamente.

**Fluxo técnico:**

```javascript
// 1. Frontend abre o lote e chama a API
useEffect(() => {
  fetch('/api/ai/receita', {
    method: 'POST',
    body: JSON.stringify({ itens: lote.itens, titulo_lote: lote.titulo })
  })
}, []);

// 2. Backend envia para a DeepSeek com um prompt de sistema estruturado
const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
  body: JSON.stringify({
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: 'Você é o Chef Inteligente... responda APENAS em JSON' },
      { role: 'user', content: `Itens: ${itens.join(', ')}` }
    ]
  })
});

// 3. A IA retorna um JSON estruturado
{
  "nome_receita": "Mini Sanduíches Gratinados",
  "emoji": "🥪",
  "descricao": "Aproveite os pães para fazer mini sanduíches...",
  "tempo_estimado": "15 min"
}
```

### Por que a IA responde em JSON?

Ao instruir a IA para retornar apenas JSON, o backend consegue fazer `JSON.parse()` diretamente na resposta e passar os dados estruturados para o frontend renderizar. Se a IA retornasse texto livre, precisaríamos de lógica extra para extrair as informações.

### Tratamento de falhas

Se a API da IA estiver indisponível (sem conexão, chave inválida), o frontend exibe a mensagem *"Chef Inteligente indisponível no momento"* — o sistema não quebra.

---

## 🚀 Como Rodar Localmente

### Pré-requisitos

- [Node.js 18+](https://nodejs.org/) instalado
- NPM (já vem com o Node.js)
- Chave da [DeepSeek API](https://platform.deepseek.com/) (gratuita para criar conta)

### Passo a Passo

#### 1. Clone o repositório

```bash
git clone https://github.com/HugoDias05/sobrazero.git
cd sobrazero
```

#### 2. Configure e inicie o Backend

```bash
cd backend

# Copie o arquivo de variáveis de ambiente
cp .env.example .env

# Abra o .env e adicione sua chave da DeepSeek:
# DEEPSEEK_API_KEY=sua_chave_aqui

# Instale as dependências
npm install

# Inicie o servidor
npm run dev
```

> ✅ Backend rodando em `http://localhost:3001`

#### 3. Configure e inicie o Frontend

```bash
# Abra um novo terminal
cd frontend

cp .env.example .env

npm install
npm run dev
```

> ✅ Frontend rodando em `http://localhost:5173`

### Imagens Pendentes (opcional para apresentação)

Para reproduzir fielmente o design do protótipo, adicione as imagens abaixo. O sistema funciona sem elas usando placeholders coloridos.

| Arquivo | Descrição |
|---|---|
| `frontend/public/onboarding-bg.jpg` | Foto de alimentos frescos para o fundo da tela inicial |
| `frontend/public/categorias/padarias.jpg` | Ícone da categoria Padarias |
| `frontend/public/categorias/hortifruti.jpg` | Ícone da categoria Hortifruti |
| `frontend/public/categorias/mercados.jpg` | Ícone da categoria Mercados |
| `frontend/public/categorias/restaurantes.jpg` | Ícone da categoria Restaurantes |
| `frontend/public/banner-frutas.png` | Imagem decorativa do banner do Feed |

---

## 🧪 Testes de Software

O SobraZero possui uma suíte completa de testes automatizados implementada com **Jest** e **Supertest**, cobrindo os principais tipos de teste estudados na disciplina.

### Por que testamos software?

> *"Tudo o que consumimos no dia a dia é testado antes de chegar às prateleiras."*
> — Prof. David Wilber Silva Daltro

Testes de software são de **natureza destrutiva** — o objetivo é encontrar falhas antes que o usuário as encontre. No SobraZero, os testes garantem que regras de negócio críticas (como "um lote não pode ser reservado duas vezes") funcionam corretamente mesmo após mudanças no código.

### Tipos de Teste Implementados

#### 🟢 Testes Unitários (CT-U01 a CT-U12)
Testam **funções isoladas**, sem dependência de banco ou rede.

```
O que testamos:
✓ Encriptação de senha com bcrypt
✓ Geração e validação de tokens JWT
✓ Validação de campos obrigatórios
✓ Regras de negócio (preço negativo, reserva dupla, ownership)
✓ Middleware de autenticação
```

> **Analogia:** É como testar cada peça de um carro separadamente antes de montar o motor.

#### 🟠 Testes de Integração (CT-I01 a CT-I22)
Testam se os **módulos se comunicam corretamente** — Frontend → API → Banco.

```
O que testamos:
✓ Fluxo completo de cadastro e login
✓ Criação de lotes com autenticação
✓ Reserva e cancelamento de lotes
✓ Controle de acesso (consumidor não cria lote; estabelecimento não reserva)
✓ Favoritos com toggle
```

> **Analogia:** É como testar o motor completo antes de colocar no carro.

#### 🟣 Testes de Regressão (CT-R01 a CT-R04)
**Reexecutam cenários críticos** após mudanças no sistema para garantir que nada quebrou.

```
O que testamos:
✓ Fluxo end-to-end completo do MVP
✓ Integridade de dados após edições
✓ Consistência de autenticação após troca de senha
✓ Soft delete preserva dados sem expô-los publicamente
```

> **Analogia:** Após trocar o pneu, você verifica se o freio, a direção e o motor ainda funcionam.

### Arquitetura dos Testes

```
backend/
└── __tests__/
    ├── setup.js           ← banco SQLite em memória (isolado, não afeta dados reais)
    ├── unit/              ← testes das funções individualmente
    ├── integration/       ← testes das rotas HTTP completas
    └── regression/        ← testes dos fluxos críticos de ponta a ponta
```

**Por que banco em memória nos testes?**
Usamos `new DatabaseSync(':memory:')` (SQLite em memória) para que cada execução de teste comece com um banco limpo e vazio. Isso garante que os testes são:
- **Reproduzíveis** — sempre dão o mesmo resultado
- **Isolados** — um teste não interfere no outro
- **Rápidos** — não há I/O de disco

### Como Rodar os Testes

```bash
cd backend

# Rodar todos os testes
npm test

# Gerar relatório JSON com sumário colorido no terminal
npm run test:report
```

### Resultados Esperados

```
PASS __tests__/unit/auth.unit.test.js
PASS __tests__/unit/lotes.unit.test.js
PASS __tests__/unit/reservas.unit.test.js
PASS __tests__/integration/auth.integration.test.js
PASS __tests__/integration/lotes.integration.test.js
PASS __tests__/integration/reservas.integration.test.js
PASS __tests__/regression/regression.test.js

Test Suites: 7 passed, 7 total
Tests:       53 passed, 53 total
```

### Relação com os Conceitos da Disciplina

| Conceito (aula) | Aplicação no SobraZero |
|---|---|
| **Erro → Defeito → Falha** | CT-U07: ausência de verificação de status (erro) → lote reservável duas vezes (defeito) → usuário vê duplicidade (falha) |
| **Testes são destrutivos** | CT-R03 força dois consumidores a reservar o mesmo lote simultaneamente para verificar o bloqueio |
| **Integridade de Dados** | CT-I17 + CT-I20: a reserva é atômica — ou completa totalmente ou rejeita com 409 |
| **Teste de Regressão** | CT-R04 garante que o soft delete de lotes não corrompe nem apaga dados do banco |

---

## 📁 Estrutura de Pastas

```
sobrazero/
├── backend/
│   ├── src/
│   │   ├── app.js              ← configura Express (sem .listen)
│   │   ├── server.js           ← inicia o servidor
│   │   ├── database.js         ← inicializa SQLite e cria as tabelas
│   │   ├── routes/
│   │   │   ├── auth.js         ← /api/auth/cadastro, login, perfil, senha
│   │   │   ├── lotes.js        ← CRUD de lotes, reservas, favoritos
│   │   │   ├── reservas.js     ← /api/reservas/minhas, /:id, DELETE /:id
│   │   │   ├── estabelecimentos.js ← /api/estabelecimentos/:id e /lotes
│   │   │   └── ai.js           ← /api/ai/receita (Chef Inteligente)
│   │   └── middleware/
│   │       └── auth.js         ← valida JWT em rotas protegidas
│   ├── __tests__/              ← suíte de testes Jest
│   │   ├── setup.js
│   │   ├── unit/
│   │   ├── integration/
│   │   └── regression/
│   ├── scripts/
│   │   └── print-report.js     ← sumário colorido do relatório de testes
│   ├── uploads/                ← imagens dos lotes e perfis
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx             ← rotas do React Router
│   │   ├── api/index.js        ← funções de chamada à API
│   │   ├── context/
│   │   │   └── AuthContext.jsx ← estado global de autenticação
│   │   └── pages/
│   │       ├── Onboarding.jsx
│   │       ├── Login.jsx
│   │       ├── Cadastro.jsx
│   │       ├── Feed.jsx
│   │       ├── TodosLotes.jsx
│   │       ├── DetalheLote.jsx
│   │       ├── Favoritos.jsx
│   │       ├── Perfil.jsx
│   │       ├── EditarPerfilConsumidor.jsx
│   │       ├── AlterarSenha.jsx
│   │       ├── DetalheReserva.jsx
│   │       ├── PerfilEstabelecimento.jsx
│   │       └── estabelecimento/
│   │           ├── DashboardEstabelecimento.jsx
│   │           ├── CriarLote.jsx
│   │           ├── EditarLote.jsx
│   │           └── EditarPerfilEstabelecimento.jsx
│   ├── public/
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 🔑 Credenciais de Teste

Use estas contas para demonstrar o sistema sem precisar cadastrar novos usuários:

| Perfil | E-mail | Senha |
|---|---|---|
| 🏪 Estabelecimento | padaria@sobrazero.com | 123456 |
| 👤 Consumidor | consumidor@sobrazero.com | 123456 |

> Os dados de seed incluem 3 lotes pré-cadastrados (Kit Padaria do Dia, Frutas para 2 dias, Cesta Básica) para facilitar a demonstração.

---

## ❓ Perguntas Frequentes

Perguntas que o professor pode fazer — e as respostas prontas:

---

**"Por que SQLite em vez de PostgreSQL?"**
> PostgreSQL é mais robusto para produção, mas requer um servidor separado para rodar. Como o objetivo é um MVP demonstrável localmente, o SQLite é a escolha ideal: funciona como um arquivo único, sem instalação extra, e a sintaxe SQL é praticamente idêntica. Em produção, a migração para PostgreSQL seria simples.

---

**"O que é um MVP?"**
> MVP (Minimum Viable Product) é a versão mais simples de um produto que já funciona de ponta a ponta e pode ser demonstrada. No SobraZero, o MVP cobre o fluxo principal: cadastro → criação de lote → reserva → histórico. Funcionalidades avançadas (pagamentos, avaliações, notificações) seriam desenvolvidas em versões futuras.

---

**"Como a autenticação JWT funciona na prática?"**
> No login, o servidor gera um token assinado com uma chave secreta (JWT_SECRET) que contém o ID, nome, e tipo do usuário. Esse token é salvo no `localStorage` do navegador. Em cada requisição protegida, o frontend envia o token no header `Authorization: Bearer <token>`. O middleware do backend decodifica e valida o token — se for válido, libera o acesso; se não, retorna 401.

---

**"O que garante que um lote não seja reservado por dois usuários ao mesmo tempo?"**
> Dois mecanismos: (1) antes de criar a reserva, o backend verifica se `lote.status === 'disponivel'`; se não, retorna 409 Conflict. (2) A atualização do status e a criação da reserva ocorrem na mesma operação no banco, evitando race conditions. O caso de teste CT-U07 e CT-I17 cobrem exatamente esse cenário.

---

**"Por que os testes usam um banco em memória?"**
> Para garantir isolamento e reprodutibilidade. Se usássemos o banco de desenvolvimento, os testes poderiam falhar dependendo dos dados existentes, ou pior, corromper dados reais. Com `':memory:'`, cada execução começa do zero e o banco é descartado ao final.

---

**"Qual a diferença entre teste unitário e teste de integração?"**
> No teste unitário, testamos uma função isolada — por exemplo, "a função de hash de senha gera um hash diferente da senha original?". No teste de integração, testamos o sistema completo em camadas — por exemplo, "quando faço POST em `/api/auth/login` com as credenciais corretas, recebo um token JWT válido?". O unitário é mais rápido e preciso; o de integração garante que tudo funciona junto.

---

**"O que é o Chef Inteligente e por que ele é automático?"**
> O Chef Inteligente é um módulo que usa a DeepSeek API para gerar receitas com os ingredientes de cada lote. É automático porque o `useEffect` do React dispara a chamada à API assim que o componente de detalhe do lote é montado — sem necessidade de nenhum clique. A ideia é reduzir a fricção: o consumidor já vê a sugestão de receita junto com os itens, incentivando a compra.

---

**"Como funciona a geolocalização?"**
> O navegador oferece a API `navigator.geolocation.getCurrentPosition()`, que solicita permissão ao usuário para acessar a localização. Se concedida, obtemos latitude e longitude. Para converter em nome de cidade/bairro, chamamos a API gratuita Nominatim (OpenStreetMap). A distância entre o usuário e cada estabelecimento é calculada com a fórmula de Haversine, que considera a curvatura da Terra.

---

**"O sistema é seguro? As senhas ficam expostas no banco?"**
> Não. As senhas são transformadas em um hash irreversível com bcrypt antes de serem salvas. Mesmo que alguém acesse diretamente o arquivo do banco, não conseguirá recuperar as senhas originais. O caso de teste CT-U02 verifica exatamente isso.

---

**"O que é soft delete e por que foi usado nos lotes?"**
> Soft delete significa que ao "excluir" um lote, o sistema não apaga o registro do banco — apenas muda o campo `status` para `encerrado`. Isso preserva o histórico (reservas passadas continuam referenciando o lote) e permite auditoria. O caso de teste CT-R04 valida que o lote encerrado desaparece da listagem pública mas permanece visível no dashboard do estabelecimento.

---

**"Como os testes garantem que o sistema funciona após mudanças?"**
> Os testes de regressão (CT-R01 a CT-R04) simulam fluxos completos de ponta a ponta — do cadastro até o cancelamento de reserva. Cada vez que alguém muda o código e roda `npm test`, esses cenários são reexecutados automaticamente. Se alguma mudança quebrar uma regra de negócio, o teste falha e o desenvolvedor é alertado antes de o código chegar em produção.

---

## 👥 Equipe

Projeto desenvolvido para as disciplinas de **Desenvolvimento de Software** e **Teste de Software** — UNINASSAU.


#### Hugo Duarte Dias
#### Caio Gomes Ferrão D'avila 
#### Ítalo Waldecy Pereira dos Santos 
#### Caetano Mesquita Londres 
#### Hélio Gomes Cunha 

---

## 📚 Referências

- FÉLIX, Rafael. **Teste de Software**. Pearson, 1ª Edição.
- Documentação oficial do [Jest](https://jestjs.io/)
- Documentação oficial do [React](https://react.dev/)
- Documentação oficial do [Express](https://expressjs.com/)
- [DeepSeek API Docs](https://platform.deepseek.com/docs)

---

<div align="center">

Feito com 🌱 para reduzir o desperdício alimentar

</div>
