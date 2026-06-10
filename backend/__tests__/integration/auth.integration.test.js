'use strict';

jest.mock('../../src/database', () => require('../setup').testDb);

const request = require('supertest');
const app = require('../../src/app');
const { resetDb, seedBasic } = require('../setup');

beforeEach(() => {
  resetDb();
  seedBasic();
});

describe('CT-I01 — Cadastro e login completo', () => {
  test('cadastro retorna token e usuário, login retorna o mesmo utilizador', async () => {
    const cadastro = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Novo User', email: 'novo@user.com', senha: 'abc123', tipo: 'consumidor' });
    expect(cadastro.status).toBe(201);
    expect(cadastro.body.token).toBeDefined();
    expect(cadastro.body.usuario.email).toBe('novo@user.com');

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'novo@user.com', senha: 'abc123' });
    expect(login.status).toBe(200);
    expect(login.body.usuario.nome).toBe('Novo User');
  });
});

describe('CT-I02 — Token JWT protege rotas autenticadas', () => {
  test('sem token → 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('token inválido → 401', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer token-falso');
    expect(res.status).toBe(401);
  });

  test('token válido → 200', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'cons@teste.com', senha: 'senha123' });
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);
    expect(res.status).toBe(200);
  });
});

describe('CT-I03 — Cadastro com email duplicado retorna 409', () => {
  test('email já existente → 409', async () => {
    const res = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Duplicado', email: 'cons@teste.com', senha: 'senha123', tipo: 'consumidor' });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/e-mail/i);
  });
});

describe('CT-I04 — GET /api/auth/me retorna perfil do utilizador logado', () => {
  test('retorna campos corretos sem senha', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'estab@teste.com', senha: 'senha123' });
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('estab@teste.com');
    expect(res.body.senha).toBeUndefined();
    expect(res.body.tipo).toBe('estabelecimento');
  });
});

describe('CT-I05 — PUT /api/auth/perfil atualiza campos', () => {
  test('atualiza nome do consumidor', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'cons@teste.com', senha: 'senha123' });
    const res = await request(app)
      .put('/api/auth/perfil')
      .set('Authorization', `Bearer ${login.body.token}`)
      .send({ nome: 'Nome Atualizado' });
    expect(res.status).toBe(200);
    expect(res.body.usuario.nome).toBe('Nome Atualizado');
    expect(res.body.token).toBeDefined();
  });
});

describe('CT-I06 — PUT /api/auth/senha com senha atual incorreta retorna 401', () => {
  test('senha errada → 401', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'cons@teste.com', senha: 'senha123' });
    const res = await request(app)
      .put('/api/auth/senha')
      .set('Authorization', `Bearer ${login.body.token}`)
      .send({ senha_atual: 'senhaErrada', nova_senha: 'novasenha123' });
    expect(res.status).toBe(401);
  });
});

describe('CT-I07 — PUT /api/auth/senha com senha correta retorna 200', () => {
  test('troca de senha bem sucedida', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'cons@teste.com', senha: 'senha123' });
    const res = await request(app)
      .put('/api/auth/senha')
      .set('Authorization', `Bearer ${login.body.token}`)
      .send({ senha_atual: 'senha123', nova_senha: 'novaSenha456' });
    expect(res.status).toBe(200);

    // Nova senha funciona no login
    const loginNovo = await request(app)
      .post('/api/auth/login')
      .send({ email: 'cons@teste.com', senha: 'novaSenha456' });
    expect(loginNovo.status).toBe(200);
  });
});

describe('CT-I08 — Cadastro com tipo inválido retorna 400', () => {
  test('tipo desconhecido → 400', async () => {
    const res = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Test', email: 'tipo@test.com', senha: '123456', tipo: 'admin' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/tipo/i);
  });
});
