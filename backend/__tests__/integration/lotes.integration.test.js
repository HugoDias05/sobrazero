'use strict';

jest.mock('../../src/database', () => require('../setup').testDb);

const request = require('supertest');
const app = require('../../src/app');
const { resetDb, seedBasic } = require('../setup');

let tokens = {};
let ids = {};

beforeEach(async () => {
  resetDb();
  ids = seedBasic();

  const resEstab = await request(app)
    .post('/api/auth/login')
    .send({ email: 'estab@teste.com', senha: 'senha123' });
  tokens.estab = resEstab.body.token;

  const resCons = await request(app)
    .post('/api/auth/login')
    .send({ email: 'cons@teste.com', senha: 'senha123' });
  tokens.cons = resCons.body.token;
});

describe('CT-I09 — POST /api/lotes cria lote como estabelecimento', () => {
  test('cria lote com campos obrigatórios', async () => {
    const res = await request(app)
      .post('/api/lotes')
      .set('Authorization', `Bearer ${tokens.estab}`)
      .field('titulo', 'Novo Lote')
      .field('itens', '["item1"]')
      .field('preco', '12.50')
      .field('horario_limite', '18:00')
      .field('categoria', 'Mercado');
    expect(res.status).toBe(201);
    expect(res.body.titulo).toBe('Novo Lote');
    expect(res.body.status).toBe('disponivel');
  });
});

describe('CT-I10 — GET /api/lotes/:id retorna lote específico', () => {
  test('retorna lote com info do estabelecimento', async () => {
    const res = await request(app).get(`/api/lotes/${ids.loteId}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(ids.loteId);
    expect(res.body.nome_estabelecimento).toBe('Padaria Teste');
  });

  test('id inexistente → 404', async () => {
    const res = await request(app).get('/api/lotes/99999');
    expect(res.status).toBe(404);
  });
});

describe('CT-I11 — GET /api/lotes/meus retorna lotes do estabelecimento', () => {
  test('estabelecimento vê apenas seus próprios lotes', async () => {
    const res = await request(app)
      .get('/api/lotes/meus')
      .set('Authorization', `Bearer ${tokens.estab}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    res.body.forEach(l => expect(l.estabelecimento_id).toBe(ids.estabelecimentoId));
  });

  test('consumidor não acessa /meus → 403', async () => {
    const res = await request(app)
      .get('/api/lotes/meus')
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(res.status).toBe(403);
  });
});

describe('CT-I12 — PUT /api/lotes/:id atualiza lote', () => {
  test('título atualizado reflete no GET', async () => {
    const res = await request(app)
      .put(`/api/lotes/${ids.loteId}`)
      .set('Authorization', `Bearer ${tokens.estab}`)
      .field('titulo', 'Título Modificado')
      .field('preco', '20.00')
      .field('horario_limite', '21:00');
    expect(res.status).toBe(200);
    expect(res.body.titulo).toBe('Título Modificado');
    expect(Number(res.body.preco)).toBe(20.00);
  });
});

describe('CT-I13 — DELETE /api/lotes/:id encerra lote', () => {
  test('lote encerrado não aparece na listagem pública', async () => {
    await request(app)
      .delete(`/api/lotes/${ids.loteId}`)
      .set('Authorization', `Bearer ${tokens.estab}`);

    const lista = await request(app).get('/api/lotes');
    const encerrado = lista.body.find(l => l.id === ids.loteId);
    expect(encerrado).toBeUndefined();
  });
});

describe('CT-I14 — GET /api/lotes/stats retorna estatísticas', () => {
  test('retorna lotes_ativos e reservas_hoje', async () => {
    const res = await request(app)
      .get('/api/lotes/stats')
      .set('Authorization', `Bearer ${tokens.estab}`);
    expect(res.status).toBe(200);
    expect(res.body.lotes_ativos).toBeDefined();
    expect(res.body.reservas_hoje).toBeDefined();
    expect(res.body.lotes_ativos).toBeGreaterThanOrEqual(1);
  });
});

describe('CT-I15 — GET /api/estabelecimentos/:id retorna perfil', () => {
  test('retorna dados do estabelecimento sem senha', async () => {
    const res = await request(app)
      .get(`/api/estabelecimentos/${ids.estabelecimentoId}`)
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(res.status).toBe(200);
    expect(res.body.nome).toBe('Padaria Teste');
    expect(res.body.senha).toBeUndefined();
  });
});

describe('CT-I16 — GET /api/lotes filtra por categoria', () => {
  test('categoria existente retorna lotes corretos', async () => {
    const res = await request(app).get('/api/lotes?categoria=Padaria');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    res.body.forEach(l => expect(l.categoria).toBe('Padaria'));
  });

  test('sem parâmetro retorna todos os disponíveis', async () => {
    const total = await request(app).get('/api/lotes');
    const padaria = await request(app).get('/api/lotes?categoria=Padaria');
    expect(total.body.length).toBeGreaterThanOrEqual(padaria.body.length);
  });
});
