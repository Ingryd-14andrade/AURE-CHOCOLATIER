// Pix pelo Mercado Pago: gera o copia e cola (POST), consulta o pagamento (GET ?id=) e recebe o aviso do Mercado Pago (POST com type=payment)
const BASE = 'https://aure-chocolatier.vercel.app';
const PROJ = 'app-aure', KEY = 'AIzaSyA6QiYHWChpIuRV40qNg1nKisSxtefuL40';
const MP = 'https://api.mercadopago.com/v1/orders';

// API de Orders do Mercado Pago (Checkout Transparente)
async function consulta(tok, id) {
  const r = await fetch(MP + '/' + encodeURIComponent(id), { headers: { Authorization: 'Bearer ' + tok } });
  const o = await r.json().catch(() => ({}));
  if (!r.ok) return null;
  const pg = ((o.transactions && o.transactions.payments) || [])[0] || {};
  const pago = o.status === 'processed' || pg.status === 'processed' || pg.status_detail === 'accredited';
  const val = Number(pg.paid_amount || pg.amount || o.total_paid_amount || o.total_amount || 0);
  return { ok: true, paid: !!pago, status: o.status || '', ref: o.external_reference || '',
    amount: Math.round(Number(o.total_amount || pg.amount || 0) * 100), paid_amount: Math.round(val * 100),
    installments: (pg.payment_method && pg.payment_method.installments) || 1,
    capture_method: (pg.payment_method && /card/.test(pg.payment_method.type || '')) ? 'credit_card' : 'pix' };
}
async function anota(c, id) { // grava o aviso; o painel confere de novo antes de dar baixa
  const doc = 'mp-' + String(id).replace(/[^a-zA-Z0-9]/g, '');
  const fields = { order_nsu: s(c.ref), transaction_nsu: s(doc), slug: s(''), receipt_url: s(''), capture_method: s(c.capture_method),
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
      const id = String(q.id || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 60);
      if (!id) return res.status(400).json({ ok: false });
      const c = await consulta(tok, id);
      return res.status(200).json(c || { ok: false });
    }
    if (req.method !== 'POST') return res.status(405).json({ ok: false });
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

    // aviso do Mercado Pago
    const aviso = (b.data && b.data.id) || q['data.id'];
    if (aviso && (b.type === 'order' || q.type === 'order' || /order/.test(b.action || '') || b.type === 'payment')) {
      const c = await consulta(tok, aviso);
      if (c && c.paid && c.ref) await anota(c, aviso);
      return res.status(200).send('ok');
    }

    // novo Pix
    const nsu = String(b.order_nsu || '').slice(0, 80);
    const valor = Math.round(Number(b.valor) * 100) / 100;
    if (!nsu || !(valor >= 1) || valor > 50000) return res.status(400).json({ ok: false, erro: 'Pedido inválido' });
    const corpo = {
      type: 'online', processing_mode: 'automatic', external_reference: nsu,
      total_amount: valor.toFixed(2),
      transactions: { payments: [{ amount: valor.toFixed(2), payment_method: { id: 'pix', type: 'bank_transfer' }, expiration_time: 'PT30M' }] },
      payer: { email: 'pedido-' + nsu.replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 40) + '@aure-chocolatier.vercel.app' }
    };
    const r = await fetch(MP, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok, 'X-Idempotency-Key': nsu + '-' + Math.round(valor * 100) }, body: JSON.stringify(corpo) });
    const j = await r.json().catch(() => ({}));
    const t = (((j.transactions && j.transactions.payments) || [])[0] || {}).payment_method || {};
    if (!r.ok || !t.qr_code) return res.status(502).json({ ok: false, erro: (j.errors && j.errors[0] && j.errors[0].message) || j.message || 'Falha ao gerar o Pix' });
    return res.status(200).json({ ok: true, id: j.id, qr: t.qr_code, img: t.qr_code_base64 || '', valor });
  } catch (e) { return res.status(500).json({ ok: false, erro: 'Erro ao gerar o Pix' }); }
};
