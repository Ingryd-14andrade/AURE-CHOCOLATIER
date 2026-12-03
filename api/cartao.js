// Cartão pelo Mercado Pago (API de Orders). Os dados do cartão nunca passam por aqui:
// o formulário do próprio Mercado Pago (Card Payment Brick) gera um token e só o token chega neste servidor.
const MP = 'https://api.mercadopago.com/v1/orders';
const MOTIVO = {
  insufficient_amount: 'O cartão não tem limite suficiente.',
  bad_filled_card_data: 'Algum dado do cartão está incorreto. Confira e tente novamente.',
  bad_filled_security_code: 'O código de segurança (CVV) está incorreto.',
  bad_filled_date: 'A data de validade do cartão está incorreta.',
  call_for_authorize: 'O banco solicitou autorização. Entre em contato com o banco ou use outro cartão.',
  card_disabled: 'Este cartão está bloqueado. Entre em contato com o banco ou use outro cartão.',
  high_risk: 'O pagamento foi recusado por segurança. Tente outro cartão ou o Pix.',
  max_attempts: 'Muitas tentativas com este cartão. Use outro cartão ou o Pix.',
  duplicated_payment: 'Este pagamento já foi realizado.'
};
module.exports = async (req, res) => {
  const tok = process.env.MP_ACCESS_TOKEN;
  if (!tok) return res.status(200).json({ ok: false, semMP: true });
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const nsu = String(b.order_nsu || '').slice(0, 80);
    const valor = Math.round(Number(b.valor) * 100) / 100;
    const f = b.form || {};
    if (!nsu || !(valor >= 1) || valor > 50000 || !f.token || !f.payment_method_id) return res.status(400).json({ ok: false, erro: 'Dados incompletos' });
    const tipo = /debit/.test(String(f.payment_type_id || '')) ? 'debit_card' : 'credit_card';
    const pm = { id: String(f.payment_method_id), type: tipo, token: String(f.token), installments: Math.max(1, parseInt(f.installments, 10) || 1) };
    const payer = { email: (f.payer && f.payer.email) || ('pedido-' + nsu.replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 40) + '@aure-chocolatier.vercel.app') };
    if (f.payer && f.payer.identification && f.payer.identification.number) payer.identification = { type: String(f.payer.identification.type || 'CPF'), number: String(f.payer.identification.number) };
    const corpo = { type: 'online', processing_mode: 'automatic', external_reference: nsu, total_amount: valor.toFixed(2),
      transactions: { payments: [{ amount: valor.toFixed(2), payment_method: pm }] }, payer };
    const r = await fetch(MP, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok, 'X-Idempotency-Key': nsu + '-c-' + String(f.token).slice(-12) }, body: JSON.stringify(corpo) });
    const j = await r.json().catch(() => ({}));
    const pg = ((j.transactions && j.transactions.payments) || [])[0] || {};
    const pago = j.status === 'processed' || pg.status === 'processed';
    if (pago) return res.status(200).json({ ok: true, paid: true, id: j.id, tipo });
    const det = pg.status_detail || j.status_detail || (j.errors && j.errors[0] && (j.errors[0].details && j.errors[0].details[0] || j.errors[0].code)) || '';
    const chave = Object.keys(MOTIVO).find(k => String(det).includes(k));
    return res.status(200).json({ ok: false, paid: false, id: j.id || null, erro: chave ? MOTIVO[chave] : 'O pagamento não foi aprovado. Confira os dados ou tente outro cartão.' });
  } catch (e) { return res.status(500).json({ ok: false, erro: 'Erro ao processar o cartão' }); }
};
