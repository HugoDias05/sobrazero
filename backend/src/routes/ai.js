const router = require('express').Router();
const OpenAI = require('openai');

router.post('/receita', async (req, res) => {
  const { itens, titulo_lote } = req.body;

  if (!process.env.DEEPSEEK_API_KEY || process.env.DEEPSEEK_API_KEY === 'COLE_SUA_CHAVE_AQUI') {
    return res.status(503).json({ error: 'API de IA não configurada.' });
  }

  const client = new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: 'https://api.deepseek.com',
  });

  try {
    const itensTexto = Array.isArray(itens) ? itens.join(', ') : itens;
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      max_tokens: 300,
      messages: [
        {
          role: 'system',
          content: `Você é o Chef Inteligente do app SobraZero, especializado em criar receitas criativas para aproveitar alimentos que seriam descartados.
Dado um lote de alimentos, sugira UMA receita prática e deliciosa.
Responda APENAS em JSON, sem markdown, sem texto adicional, no seguinte formato:
{
  "nome_receita": "Nome da Receita",
  "emoji": "🥪",
  "descricao": "Descrição curta e apetitosa da receita (máximo 3 linhas)",
  "tempo_estimado": "15 min"
}`,
        },
        {
          role: 'user',
          content: `Lote: ${titulo_lote}\nItens: ${itensTexto}`,
        },
      ],
    });

    const text = completion.choices[0].message.content.trim();
    const json = JSON.parse(text);
    res.json(json);
  } catch (err) {
    console.error('Erro IA:', err.message);
    res.status(500).json({ error: 'Erro ao gerar receita.' });
  }
});

module.exports = router;
