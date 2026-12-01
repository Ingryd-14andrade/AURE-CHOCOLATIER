// Pix pelo Mercado Pago: gera o copia e cola (POST), consulta o pagamento (GET ?id=) e recebe o aviso do Mercado Pago (POST com type=payment)
const BASE = 'https://aure-chocolatier.vercel.app';
const PROJ = 'app-aure', KEY = 'AIzaSyA6QiYHWChpIuRV40qNg1nKisSxtefuL40';
const MP = 'https://api.mercadopago.com/v1/payments';
const s = v => ({ stringValue: String(v == null ? '' : v).slice(0, 300) });
const n = v => ({ integerValue: String(Math.round(Number(v) || 0)) });

async function consulta(tok, id) {
  const r = await fetch(MP + '/' + encodeURIComponent(id), { headers: { Authorization: 'Bearer ' + tok } });
  const p = await r.json().catch(() => ({}));
  if (!r.ok) return null;
  return { ok: true, paid: p.status === 'approved', status: p.status || '', ref: p.external_reference || '',
    amount: Math.round((p.transaction_amount || 0) * 100), paid_amount: Math.round(((p.transaction_details && p.transaction_details.total_paid_amount) || p.transaction_amount || 0) * 100),
    installments: 1, capture_method: 'pix' };
}
async function anota(c, id) { // grava o aviso; o painel confere de novo antes de dar baixa
  const doc = 'mp-' + String(id).replace(/[^0-9]/g, '');
  const fields = { order_nsu: s(c.ref), transaction_nsu: s(doc), slug: s(''), receipt_url: s(''), capture_method: s('pix'),
    amount: n(c.amount), paid_amount: n(c.paid_amount), origem: s('mp'), criado: s(new Date().toISOString()) };
  await fetch(`https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents/pagamentos?documentId=${doc}&key=${KEY}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) }).catch(() => {});
}

module.exports = async (req, res) => {
  const tok = process.env.MP_ACCESS_TOKEN;
  if (!tok) return res.status(200).json({ ok: false, semMP: true });
  try {
    const q = req.query || {};
    if (req.method === 'GET') {
      const id = String(q.id || '').replace(/[^0-9]/g, '');
      if (!id) return res.status(400).json({ ok: false });
      const c = await consulta(tok, id);
      return res.status(200).json(c || { ok: false });
    }
    if (req.method !== 'POST') return res.status(405).json({ ok: false });
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

    // aviso do Mercado Pago
    const aviso = (b.data && b.data.id) || q['data.id'] || (q.topic === 'payment' && q.id);
    if (aviso && (b.type === 'payment' || q.type === 'payment' || q.topic === 'payment' || /payment/.test(b.action || ''))) {
      const c = await consulta(tok, aviso);
      if (c && c.paid && c.ref) await anota(c, aviso);
      return res.status(200).send('ok');
    }

    // novo Pix
    const nsu = String(b.order_nsu || '').slice(0, 80);
    const valor = Math.round(Number(b.valor) * 100) / 100;
    if (!nsu || !(valor >= 1) || valor > 50000) return res.status(400).json({ ok: false, erro: 'Pedido inválido' });
    const exp = new Date(Date.now() + 30 * 60000 - 3 * 3600000).toISOString().replace('Z', '-03:00');
    const nome = String(b.nome || 'Cliente').trim().split(/\s+/);
    const corpo = {
      transaction_amount: valor,
      description: String(b.descricao || 'Pedido Aure Chocolatier').slice(0, 120),
      payment_method_id: 'pix',
      external_reference: nsu,
      notification_url: BASE + '/api/pix',
      date_of_expiration: exp,
      payer: { email: 'pedido-' + nsu.replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 40) + '@aure-chocolatier.vercel.app', first_name: nome[0].slice(0, 40), last_name: nome.slice(1).join(' ').slice(0, 40) || undefined }
    };
    const r = await fetch(MP, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok, 'X-Idempotency-Key': nsu + '-' + Math.round(valor * 100) }, body: JSON.stringify(corpo) });
    const j = await r.json().catch(() => ({}));
    const t = j.point_of_interaction && j.point_of_interaction.transaction_data;
    if (!r.ok || !t || !t.qr_code) return res.status(502).json({ ok: false, erro: j.message || 'Falha ao gerar o Pix' });
    return res.status(200).json({ ok: true, id: j.id, qr: t.qr_code, img: t.qr_code_base64 || '', valor });
  } catch (e) { return res.status(500).json({ ok: false, erro: 'Erro ao gerar o Pix' }); }
};
