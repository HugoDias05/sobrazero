const router = require('express').Router();
const multer = require('multer');
const path = require('path');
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
  const lotes = db.prepare(`
    SELECT l.*, u.nome AS nome_estabelecimento
    FROM lotes l
    JOIN usuarios u ON u.id = l.estabelecimento_id
    WHERE l.status = 'disponivel'
    ORDER BY l.criado_em DESC
  `).all();
  res.json(lotes);
});

router.get('/favoritos/meus', auth, (req, res) => {
  if (req.user.tipo !== 'consumidor') {
    return res.status(403).json({ error: 'Apenas consumidores podem ver favoritos.' });
  }
  const lotes = db.prepare(`
    SELECT l.*, u.nome AS nome_estabelecimento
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

router.get('/:id', (req, res) => {
  const lote = db.prepare(`
    SELECT l.*, u.nome AS nome_estabelecimento, u.email AS email_estabelecimento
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
  const { titulo, descricao, itens, preco, horario_limite } = req.body;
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
    `INSERT INTO lotes (titulo, descricao, itens, preco, horario_limite, imagem_url, estabelecimento_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(titulo, descricao || '', itensArray, parseFloat(preco), horario_limite, imagem_url, req.user.id);

  const lote = db.prepare('SELECT * FROM lotes WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(lote);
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
