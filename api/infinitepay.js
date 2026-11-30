// Webhook da InfinitePay: só anota o aviso. O painel confere com /api/verificar antes de dar baixa.
const PROJ = 'app-aure', KEY = 'AIzaSyA6QiYHWChpIuRV40qNg1nKisSxtefuL40';
const s = v => ({ stringValue: String(v == null ? '' : v).slice(0, 300) });
const n = v => ({ integerValue: String(Math.round(Number(v) || 0)) });
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(200).send('ok');
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    if (!b.transaction_nsu || !b.order_nsu) return res.status(400).send('faltam dados');
    const id = String(b.transaction_nsu).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100);
    const fields = { order_nsu: s(b.order_nsu), transaction_nsu: s(b.transaction_nsu), slug: s(b.invoice_slug || b.slug),
      receipt_url: s(b.receipt_url), capture_method: s(b.capture_method), amount: n(b.amount), paid_amount: n(b.paid_amount),
      origem: s('webhook'), criado: s(new Date().toISOString()) };
    await fetch(`https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents/pagamentos?documentId=${id}&key=${KEY}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) });
    return res.status(200).send('ok');
  } catch (e) { return res.status(200).send('ok'); }
};
