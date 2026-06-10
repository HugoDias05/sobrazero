const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../database');
const auth = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads'),
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage });

router.get('/', (req, res) => {
  const { categoria } = req.query;
  let query = `
    SELECT l.*, u.nome AS nome_estabelecimento, u.latitude, u.longitude
    FROM lotes l
    JOIN usuarios u ON u.id = l.estabelecimento_id
    WHERE l.status = 'disponivel'
  `;
  const params = [];
  if (categoria) {
    query += ' AND l.categoria = ?';
    params.push(categoria);
  }
  query += ' ORDER BY l.criado_em DESC';
  res.json(db.prepare(query).all(...params));
});

router.get('/favoritos/meus', auth, (req, res) => {
  if (req.user.tipo !== 'consumidor') {
    return res.status(403).json({ error: 'Apenas consumidores podem ver favoritos.' });
  }
  const lotes = db.prepare(`
    SELECT l.*, u.nome AS nome_estabelecimento, u.latitude, u.longitude
    FROM favoritos f
    JOIN lotes l ON l.id = f.lote_id
    JOIN usuarios u ON u.id = l.estabelecimento_id
    WHERE f.consumidor_id = ?
    ORDER BY f.id DESC
  `).all(req.user.id);
  res.json(lotes);
});

router.get('/meus', auth, (req, res) => {
  if (req.user.tipo !== 'estabelecimento') {
    return res.status(403).json({ error: 'Apenas estabelecimentos podem ver seus lotes.' });
  }
  const lotes = db.prepare(
    'SELECT * FROM lotes WHERE estabelecimento_id = ? ORDER BY criado_em DESC'
  ).all(req.user.id);
  res.json(lotes);
});

router.get('/stats', auth, (req, res) => {
  if (req.user.tipo !== 'estabelecimento') {
    return res.status(403).json({ error: 'Acesso negado.' });
  }
  const ativos = db.prepare(
    "SELECT COUNT(*) as c FROM lotes WHERE estabelecimento_id = ? AND status = 'disponivel'"
  ).get(req.user.id);

  const hoje = new Date().toISOString().slice(0, 10);
  const reservasHoje = db.prepare(`
    SELECT COUNT(*) as c FROM reservas r
    JOIN lotes l ON l.id = r.lote_id
    WHERE l.estabelecimento_id = ? AND DATE(r.criado_em) = ?
  `).get(req.user.id, hoje);

  res.json({ lotes_ativos: ativos.c, reservas_hoje: reservasHoje.c });
});

router.get('/minhas-reservas', auth, (req, res) => {
  if (req.user.tipo !== 'consumidor') {
    return res.status(403).json({ error: 'Acesso negado.' });
  }
  const reservas = db.prepare(`
    SELECT r.id, r.criado_em, l.titulo, l.preco, l.status, l.imagem_url,
           u.nome AS nome_estabelecimento
    FROM reservas r
    JOIN lotes l ON l.id = r.lote_id
    JOIN usuarios u ON u.id = l.estabelecimento_id
    WHERE r.consumidor_id = ?
    ORDER BY r.criado_em DESC
  `).all(req.user.id);
  res.json(reservas);
});

router.get('/:id/reserva', auth, (req, res) => {
  if (req.user.tipo !== 'estabelecimento') {
    return res.status(403).json({ error: 'Acesso negado.' });
  }
  const lote = db.prepare('SELECT * FROM lotes WHERE id = ?').get(req.params.id);
  if (!lote) return res.status(404).json({ error: 'Lote não encontrado.' });
  if (lote.estabelecimento_id !== req.user.id) return res.status(403).json({ error: 'Acesso negado.' });

  const reserva = db.prepare(`
    SELECT r.id, r.criado_em, c.id as consumidor_id, c.nome as consumidor_nome, c.email as consumidor_email
    FROM reservas r
    JOIN usuarios c ON c.id = r.consumidor_id
    WHERE r.lote_id = ?
    ORDER BY r.criado_em DESC LIMIT 1
  `).get(req.params.id);

  if (!reserva) return res.status(404).json({ error: 'Nenhuma reserva encontrada para este lote.' });
  res.json({
    id: reserva.id,
    criado_em: reserva.criado_em,
    consumidor: {
      id: reserva.consumidor_id,
      nome: reserva.consumidor_nome,
      email: reserva.consumidor_email,
    },
  });
});

router.get('/:id', (req, res) => {
  const lote = db.prepare(`
    SELECT l.*, u.nome AS nome_estabelecimento, u.email AS email_estabelecimento,
           u.latitude, u.longitude
    FROM lotes l
    JOIN usuarios u ON u.id = l.estabelecimento_id
    WHERE l.id = ?
  `).get(req.params.id);
  if (!lote) return res.status(404).json({ error: 'Lote não encontrado.' });
  res.json(lote);
});

router.post('/', auth, upload.single('imagem'), (req, res) => {
  if (req.user.tipo !== 'estabelecimento') {
    return res.status(403).json({ error: 'Apenas estabelecimentos podem criar lotes.' });
  }
  const { titulo, descricao, itens, preco, horario_limite, categoria } = req.body;
  if (!titulo || !itens || !preco || !horario_limite) {
    return res.status(400).json({ error: 'Campos obrigatórios faltando.' });
  }

  let itensArray;
  try {
    itensArray = typeof itens === 'string' && itens.startsWith('[')
      ? itens
      : JSON.stringify(itens.split('\n').map(s => s.trim()).filter(Boolean));
  } catch {
    itensArray = JSON.stringify([itens]);
  }

  const imagem_url = req.file ? `/uploads/${req.file.filename}` : null;

  const result = db.prepare(
    `INSERT INTO lotes (titulo, descricao, itens, preco, horario_limite, imagem_url, estabelecimento_id, categoria)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(titulo, descricao || '', itensArray, parseFloat(preco), horario_limite, imagem_url, req.user.id, categoria || 'Outro');

  const lote = db.prepare('SELECT * FROM lotes WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(lote);
});

router.put('/:id', auth, upload.single('imagem'), (req, res) => {
  if (req.user.tipo !== 'estabelecimento') {
    return res.status(403).json({ error: 'Acesso negado.' });
  }
  const lote = db.prepare('SELECT * FROM lotes WHERE id = ?').get(req.params.id);
  if (!lote) return res.status(404).json({ error: 'Lote não encontrado.' });
  if (lote.estabelecimento_id !== req.user.id) {
    return res.status(403).json({ error: 'Acesso negado.' });
  }

  const { titulo, descricao, itens, preco, horario_limite, categoria } = req.body;

  let imagem_url = lote.imagem_url;
  if (req.file) {
    if (lote.imagem_url) {
      try { fs.unlinkSync(path.join(__dirname, '..', '..', lote.imagem_url)); } catch {}
    }
    imagem_url = `/uploads/${req.file.filename}`;
  }

  let itensProcessed = lote.itens;
  if (itens) {
    try {
      itensProcessed = typeof itens === 'string' && itens.startsWith('[')
        ? itens
        : JSON.stringify(itens.split('\n').map(s => s.trim()).filter(Boolean));
    } catch {
      itensProcessed = JSON.stringify([itens]);
    }
  }

  db.prepare(
    `UPDATE lotes SET titulo=?, descricao=?, itens=?, preco=?, horario_limite=?, imagem_url=?, categoria=?
     WHERE id=?`
  ).run(
    titulo || lote.titulo,
    descricao !== undefined ? descricao : lote.descricao,
    itensProcessed,
    preco ? parseFloat(preco) : lote.preco,
    horario_limite || lote.horario_limite,
    imagem_url,
    categoria || lote.categoria,
    req.params.id
  );

  res.json(db.prepare('SELECT * FROM lotes WHERE id = ?').get(req.params.id));
});

router.delete('/:id', auth, (req, res) => {
  if (req.user.tipo !== 'estabelecimento') {
    return res.status(403).json({ error: 'Acesso negado.' });
  }
  const lote = db.prepare('SELECT * FROM lotes WHERE id = ?').get(req.params.id);
  if (!lote) return res.status(404).json({ error: 'Lote não encontrado.' });
  if (lote.estabelecimento_id !== req.user.id) {
    return res.status(403).json({ error: 'Acesso negado.' });
  }
  db.prepare("UPDATE lotes SET status = 'encerrado' WHERE id = ?").run(req.params.id);
  res.json({ message: 'Lote encerrado com sucesso.' });
});

router.post('/:id/reservar', auth, (req, res) => {
  if (req.user.tipo !== 'consumidor') {
    return res.status(403).json({ error: 'Apenas consumidores podem reservar.' });
  }
  const lote = db.prepare('SELECT * FROM lotes WHERE id = ?').get(req.params.id);
  if (!lote) return res.status(404).json({ error: 'Lote não encontrado.' });
  if (lote.status !== 'disponivel') {
    return res.status(409).json({ error: 'Este lote já foi reservado ou encerrado.' });
  }

  const reservaExistente = db.prepare(
    'SELECT id FROM reservas WHERE lote_id = ? AND consumidor_id = ?'
  ).get(req.params.id, req.user.id);
  if (reservaExistente) {
    return res.status(409).json({ error: 'Você já reservou este lote.' });
  }

  db.prepare('INSERT INTO reservas (lote_id, consumidor_id) VALUES (?, ?)').run(req.params.id, req.user.id);
  db.prepare("UPDATE lotes SET status = 'reservado' WHERE id = ?").run(req.params.id);

  res.json({ message: 'Lote reservado com sucesso!' });
});

router.post('/:id/favoritar', auth, (req, res) => {
  if (req.user.tipo !== 'consumidor') {
    return res.status(403).json({ error: 'Apenas consumidores podem favoritar.' });
  }
  const existente = db.prepare(
    'SELECT id FROM favoritos WHERE lote_id = ? AND consumidor_id = ?'
  ).get(req.params.id, req.user.id);

  if (existente) {
    db.prepare('DELETE FROM favoritos WHERE lote_id = ? AND consumidor_id = ?').run(req.params.id, req.user.id);
    return res.json({ favoritado: false });
  }

  db.prepare('INSERT INTO favoritos (lote_id, consumidor_id) VALUES (?, ?)').run(req.params.id, req.user.id);
  res.json({ favoritado: true });
});

module.exports = router;
