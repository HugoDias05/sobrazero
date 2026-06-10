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

describe('CT-I17 — POST /api/lotes/:id/reservar cria reserva', () => {
  test('consumidor reserva lote disponível com sucesso', async () => {
    const res = await request(app)
      .post(`/api/lotes/${ids.loteId}/reservar`)
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/reservado/i);

    const lote = await request(app).get(`/api/lotes/${ids.loteId}`);
    expect(lote.body.status).toBe('reservado');
  });

  test('estabelecimento não pode reservar → 403', async () => {
    const res = await request(app)
      .post(`/api/lotes/${ids.loteId}/reservar`)
      .set('Authorization', `Bearer ${tokens.estab}`);
    expect(res.status).toBe(403);
  });
});

describe('CT-I18 — GET /api/reservas/minhas lista reservas do consumidor', () => {
  test('retorna lista com estrutura correta (lote + estabelecimento)', async () => {
    await request(app)
      .post(`/api/lotes/${ids.loteId}/reservar`)
      .set('Authorization', `Bearer ${tokens.cons}`);

    const res = await request(app)
      .get('/api/reservas/minhas')
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);

    const reserva = res.body[0];
    expect(reserva.lote).toBeDefined();
    expect(reserva.estabelecimento).toBeDefined();
    expect(reserva.lote.titulo).toBe('Kit Padaria');
    expect(reserva.estabelecimento.nome).toBe('Padaria Teste');
  });
});

describe('CT-I19 — GET /api/reservas/:id retorna detalhe da reserva', () => {
  test('retorna reserva com dados completos', async () => {
    await request(app)
      .post(`/api/lotes/${ids.loteId}/reservar`)
      .set('Authorization', `Bearer ${tokens.cons}`);

    const minhas = await request(app)
      .get('/api/reservas/minhas')
      .set('Authorization', `Bearer ${tokens.cons}`);
    const reservaId = minhas.body[0].id;

    const res = await request(app)
      .get(`/api/reservas/${reservaId}`)
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(reservaId);
    expect(res.body.lote.id).toBe(ids.loteId);
  });

  test('outro consumidor não acessa reserva alheia → 403', async () => {
    await request(app)
      .post(`/api/lotes/${ids.loteId}/reservar`)
      .set('Authorization', `Bearer ${tokens.cons}`);

    const minhas = await request(app)
      .get('/api/reservas/minhas')
      .set('Authorization', `Bearer ${tokens.cons}`);
    const reservaId = minhas.body[0].id;

    const outroCad = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Outro', email: 'outro@cons.com', senha: 'senha123', tipo: 'consumidor' });

    const res = await request(app)
      .get(`/api/reservas/${reservaId}`)
      .set('Authorization', `Bearer ${outroCad.body.token}`);
    expect(res.status).toBe(403);
  });
});

describe('CT-I20 — DELETE /api/reservas/:id cancela reserva', () => {
  test('cancelamento bem sucedido remove reserva e restaura lote', async () => {
    await request(app)
      .post(`/api/lotes/${ids.loteId}/reservar`)
      .set('Authorization', `Bearer ${tokens.cons}`);

    const minhas = await request(app)
      .get('/api/reservas/minhas')
      .set('Authorization', `Bearer ${tokens.cons}`);
    const reservaId = minhas.body[0].id;

    const del = await request(app)
      .delete(`/api/reservas/${reservaId}`)
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(del.status).toBe(200);

    const minhasApos = await request(app)
      .get('/api/reservas/minhas')
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(minhasApos.body.length).toBe(0);
  });
});

describe('CT-I21 — GET /api/lotes/:id/reserva retorna info do reservante', () => {
  test('estabelecimento vê dados do consumidor que reservou', async () => {
    await request(app)
      .post(`/api/lotes/${ids.loteId}/reservar`)
      .set('Authorization', `Bearer ${tokens.cons}`);

    const res = await request(app)
      .get(`/api/lotes/${ids.loteId}/reserva`)
      .set('Authorization', `Bearer ${tokens.estab}`);
    expect(res.status).toBe(200);
    expect(res.body.consumidor.email).toBe('cons@teste.com');
    expect(res.body.consumidor.nome).toBe('Consumidor Teste');
  });

  test('consumidor não acessa esta rota → 403', async () => {
    const res = await request(app)
      .get(`/api/lotes/${ids.loteId}/reserva`)
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(res.status).toBe(403);
  });
});

describe('CT-I22 — POST /api/lotes/:id/favoritar toggle favorito', () => {
  test('favoritar e desfavoritar alterna corretamente', async () => {
    const fav1 = await request(app)
      .post(`/api/lotes/${ids.loteId}/favoritar`)
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(fav1.status).toBe(200);
    expect(fav1.body.favoritado).toBe(true);

    const fav2 = await request(app)
      .post(`/api/lotes/${ids.loteId}/favoritar`)
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(fav2.status).toBe(200);
    expect(fav2.body.favoritado).toBe(false);
  });
});
