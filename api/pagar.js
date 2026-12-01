// Cria o link de pagamento do Checkout Integrado da InfinitePay
const BASE = 'https://aure-chocolatier.vercel.app';
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const handle = process.env.INFINITEPAY_HANDLE;
  if (!handle) return res.status(500).json({ ok: false, erro: 'InfiniteTag não configurada' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const nsu = String(b.order_nsu || '').slice(0, 80);
    const itens = (Array.isArray(b.items) ? b.items : []).slice(0, 60).map(i => ({
      description: String(i.description || 'Item').slice(0, 120),
      quantity: Math.max(1, parseInt(i.quantity, 10) || 1),
      price: Math.max(1, Math.round(Number(i.price) || 0))
    }));
    const total = itens.reduce((a, i) => a + i.price * i.quantity, 0);
    if (!nsu || !itens.length || total < 100 || total > 5000000) return res.status(400).json({ ok: false, erro: 'Pedido inválido' });
    const corpo = { handle, order_nsu: nsu, items: itens,
      redirect_url: BASE + '/?pago=1', webhook_url: BASE + '/api/infinitepay' };
    const c = b.customer || {};
    const cust = {};
    if (c.name) cust.name = String(c.name).slice(0, 80);
    if (c.phone_number) { let d = String(c.phone_number).replace(/\D/g, ''); if (d.length === 10 || d.length === 11) d = '55' + d; if (d.length >= 12 && d.length <= 13) cust.phone_number = '+' + d; }
    if (c.email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)) cust.email = String(c.email).slice(0, 120);
    if (Object.keys(cust).length) corpo.customer = cust;
    const headers = { 'Content-Type': 'application/json' };
    const chave = process.env.INFINITEPAY_API_KEY;
    if (chave) headers['X-Api-Key'] = chave;
    const envia = body => fetch('https://api.checkout.infinitepay.io/links', { method: 'POST', headers, body: JSON.stringify(body) });
    let r, j;
    if (chave) { // com a chave: sem endereço de entrega e só o meio escolhido
      const opt = { require_delivery_address: false };
      if (b.metodo === 'pix') opt.payment_methods_enabled = ['pix'];
      if (b.metodo === 'cartao') opt.payment_methods_enabled = ['credit_card'];
      r = await envia({ ...corpo, options: opt }); j = await r.json().catch(() => ({}));
      if (!r.ok || !(j.url || j.link)) { r = await envia({ ...corpo, options: { require_delivery_address: false } }); j = await r.json().catch(() => ({})); }
    }
    if (!r || !r.ok || !(j.url || j.link || (j.data && (j.data.url || j.data.link)))) { r = await envia(corpo); j = await r.json().catch(() => ({})); }
    const url = j.url || j.link || (j.data && (j.data.url || j.data.link));
    if (!r.ok || !url) return res.status(502).json({ ok: false, erro: j.message || 'Falha ao gerar o link' });
    return res.status(200).json({ ok: true, url });
  } catch (e) { return res.status(500).json({ ok: false, erro: 'Erro ao gerar o link' }); }
};
