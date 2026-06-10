const router = require('express').Router();
const db = require('../database');
const auth = require('../middleware/auth');

function formatReserva(r) {
  return {
    id: r.id,
    criado_em: r.criado_em,
    lote: {
      id: r.lote_id,
      titulo: r.titulo,
      preco: r.preco,
      horario_limite: r.horario_limite,
      imagem_url: r.imagem_url,
      categoria: r.categoria,
      itens: r.itens,
      status: r.lote_status,
    },
    estabelecimento: {
      id: r.estab_id,
      nome: r.estab_nome,
      endereco: r.estab_endereco,
      bairro: r.estab_bairro,
      cidade: r.estab_cidade,
    },
  };
}

const SELECT_RESERVA = `
  SELECT r.id, r.criado_em, r.consumidor_id,
         l.id as lote_id, l.titulo, l.preco, l.horario_limite, l.imagem_url, l.categoria, l.itens,
         l.status as lote_status,
         u.id as estab_id, u.nome as estab_nome, u.endereco as estab_endereco,
         u.bairro as estab_bairro, u.cidade as estab_cidade
  FROM reservas r
  JOIN lotes l ON l.id = r.lote_id
  JOIN usuarios u ON u.id = l.estabelecimento_id
`;

router.get('/minhas', auth, (req, res) => {
  if (req.user.tipo !== 'consumidor') {
    return res.status(403).json({ error: 'Acesso negado.' });
  }
  const rows = db.prepare(`${SELECT_RESERVA} WHERE r.consumidor_id = ? ORDER BY r.criado_em DESC`).all(req.user.id);
  res.json(rows.map(formatReserva));
});

router.get('/:id', auth, (req, res) => {
  if (req.user.tipo !== 'consumidor') {
    return res.status(403).json({ error: 'Acesso negado.' });
  }
  const row = db.prepare(`${SELECT_RESERVA} WHERE r.id = ?`).get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Reserva não encontrada.' });
  if (row.consumidor_id !== req.user.id) return res.status(403).json({ error: 'Acesso negado.' });
  res.json(formatReserva(row));
});

router.delete('/:id', auth, (req, res) => {
  if (req.user.tipo !== 'consumidor') {
    return res.status(403).json({ error: 'Acesso negado.' });
  }
  const reserva = db.prepare('SELECT * FROM reservas WHERE id = ?').get(req.params.id);
  if (!reserva) return res.status(404).json({ error: 'Reserva não encontrada.' });
  if (reserva.consumidor_id !== req.user.id) return res.status(403).json({ error: 'Acesso negado.' });

  db.prepare('DELETE FROM reservas WHERE id = ?').run(req.params.id);
  db.prepare("UPDATE lotes SET status = 'disponivel' WHERE id = ?").run(reserva.lote_id);
  res.json({ message: 'Reserva cancelada com sucesso.' });
});

module.exports = router;
