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

describe('CT-U05 — GET /api/lotes retorna apenas lotes disponíveis', () => {
  test('lote encerrado não aparece na listagem pública', async () => {
    const { testDb } = require('../setup');
    testDb.prepare("UPDATE lotes SET status = 'encerrado' WHERE id = ?").run(ids.loteId);

    const res = await request(app).get('/api/lotes');
    expect(res.status).toBe(200);
    const encerrado = res.body.find(l => l.id === ids.loteId);
    expect(encerrado).toBeUndefined();
  });

  test('lote disponível aparece na listagem', async () => {
    const res = await request(app).get('/api/lotes');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0].status).toBe('disponivel');
  });
});

describe('CT-U06 — POST /api/lotes retorna 403 para consumidor', () => {
  test('consumidor não pode criar lote', async () => {
    const res = await request(app)
      .post('/api/lotes')
      .set('Authorization', `Bearer ${tokens.cons}`)
      .send({ titulo: 'Lote Teste', itens: 'item', preco: 10, horario_limite: '18:00' });
    expect(res.status).toBe(403);
  });
});

describe('CT-U07 — Reserva duplicada retorna 409', () => {
  test('consumidor não pode reservar o mesmo lote duas vezes', async () => {
    await request(app)
      .post(`/api/lotes/${ids.loteId}/reservar`)
      .set('Authorization', `Bearer ${tokens.cons}`);

    const res2 = await request(app)
      .post(`/api/lotes/${ids.loteId}/reservar`)
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(res2.status).toBe(409);
  });
});

describe('CT-U08 — PUT /api/lotes/:id retorna 403 para outro estabelecimento', () => {
  test('estabelecimento diferente não pode editar lote alheio', async () => {
    const resNovoEstab = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Outro Estab', email: 'outro@estab.com', senha: 'senha123', tipo: 'estabelecimento' });
    const outroToken = resNovoEstab.body.token;

    const res = await request(app)
      .put(`/api/lotes/${ids.loteId}`)
      .set('Authorization', `Bearer ${outroToken}`)
      .send({ titulo: 'Título Alterado' });
    expect(res.status).toBe(403);
  });
});

describe('CT-U09 — DELETE /api/lotes/:id é soft delete (status=encerrado)', () => {
  test('encerrar lote não remove da tabela, apenas muda status', async () => {
    const res = await request(app)
      .delete(`/api/lotes/${ids.loteId}`)
      .set('Authorization', `Bearer ${tokens.estab}`);
    expect(res.status).toBe(200);

    const { testDb } = require('../setup');
    const lote = testDb.prepare('SELECT * FROM lotes WHERE id = ?').get(ids.loteId);
    expect(lote).toBeDefined();
    expect(lote.status).toBe('encerrado');
  });
});
