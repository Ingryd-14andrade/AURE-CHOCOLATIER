// Confere com a InfinitePay se um pagamento foi mesmo aprovado
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const handle = process.env.INFINITEPAY_HANDLE;
  if (!handle) return res.status(500).json({ ok: false });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const corpo = { handle, order_nsu: String(b.order_nsu || ''), transaction_nsu: String(b.transaction_nsu || ''), slug: String(b.slug || '') };
    if (!corpo.order_nsu || !corpo.transaction_nsu || !corpo.slug) return res.status(400).json({ ok: false });
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.INFINITEPAY_API_KEY) headers['X-Api-Key'] = process.env.INFINITEPAY_API_KEY;
    const r = await fetch('https://api.checkout.infinitepay.io/payment_check', { method: 'POST', headers, body: JSON.stringify(corpo) });
    const j = await r.json().catch(() => ({}));
    return res.status(200).json({ ok: true, paid: !!(j.success && j.paid), amount: j.amount || 0, paid_amount: j.paid_amount || 0, installments: j.installments || 1, capture_method: j.capture_method || '' });
  } catch (e) { return res.status(500).json({ ok: false }); }
};
