const L = require("./_lib");

// O aviso recebido só traz um número. O status é sempre consultado direto no
// Mercado Pago com a nossa chave, então um aviso falso não marca pedido como pago.
module.exports = L.rota(async (req, res) => {
  const tipo = req.query.type || req.body?.type;
  const id = String(req.query["data.id"] || req.body?.data?.id || "");
  if (tipo !== "payment" || !/^\d+$/.test(id)) return res.status(200).end();

  const pg = await L.chamar("https://api.mercadopago.com/v1/payments/" + id, {
    headers: { Authorization: "Bearer " + L.env("MP_ACCESS_TOKEN") },
  });
  const ref = String(pg.external_reference || "");
  if (!/^[0-9a-f-]{36}$/i.test(ref)) return res.status(200).end();

  const chave = L.env("SUPABASE_SECRET_KEY");
  const url = L.SUPABASE_URL + "/rest/v1/pedidos?id=eq." + ref;
  const [pedido] = await L.chamar(url, { headers: { apikey: chave } });
  if (!pedido) return res.status(200).end();

  const valorConfere = pg.currency_id === "BRL" && Math.round(pg.transaction_amount * 100) === pedido.total_centavos;
  let status = { approved: "pago", pending: "pendente", in_process: "pendente", rejected: "recusado", cancelled: "cancelado", refunded: "estornado", charged_back: "estornado" }[pg.status];
  if (status === "pago" && !valorConfere) status = "conferir";
  // Um pedido pago só muda se o mesmo pagamento for estornado.
  const travado = pedido.status === "pago" && !(status === "estornado" && String(pedido.pagamento_id) === id);
  if (status && !travado) {
    await L.chamar(url, {
      method: "PATCH",
      headers: { apikey: chave, "Content-Type": "application/json" },
      body: JSON.stringify({ status, pagamento_id: id }),
    });
  }
  res.status(200).end();
});
