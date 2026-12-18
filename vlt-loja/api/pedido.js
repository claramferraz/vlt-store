const L = require("./_lib");

module.exports = L.rota(async (req, res) => {
  // 1. Só cliente logada compra
  const r = await fetch(L.SUPABASE_URL + "/auth/v1/user", {
    headers: { apikey: L.SUPABASE_PUBLICA, Authorization: req.headers.authorization || "" },
  });
  if (!r.ok) throw new L.Erro(401, "Entre na sua conta para comprar.");
  const usuario = await r.json();

  // 2. Recalcula itens e frete no servidor
  const { itens, endereco = {}, freteId, pix } = req.body || {};
  const B = require("./_beneficios");
  const lista = L.lerItens(itens);
  const cep = L.lerCep(endereco.cep);
  const campos = ["nome", "rua", "numero", "bairro", "cidade", "uf"];
  const entrega = { cep, complemento: String(endereco.complemento || "").slice(0, 100) };
  for (const c of campos) {
    entrega[c] = String(endereco[c] || "").trim().slice(0, 120);
    if (!entrega[c]) throw new L.Erro(400, "Preencha o endereço completo.");
  }
  // Celular com DDD, para a loja avisar sobre o pedido pelo WhatsApp
  entrega.telefone = String(endereco.telefone || "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  if (!/^\d{10,11}$/.test(entrega.telefone)) throw new L.Erro(400, "Informe um celular com DDD.");
  const frete = (await L.cotar(cep, lista)).find((f) => String(f.id) === String(freteId));
  if (!frete) throw new L.Erro(400, "Calcule o frete novamente.");
  // Pix: 5% de desconto nas peças (o frete não entra no desconto)
  if (pix === true) lista.forEach((p) => { p.preco = B.precoPix(p.preco); });
  const total = lista.reduce((s, p) => s + p.preco * p.qtd, 0) + frete.centavos;

  const site = L.env("SITE_URL").replace(/\/+$/, "");
  const token = L.env("MP_ACCESS_TOKEN");
  const chave = L.env("SUPABASE_SECRET_KEY");

  // 3. Grava o pedido
  const [pedido] = await L.chamar(L.SUPABASE_URL + "/rest/v1/pedidos", {
    method: "POST",
    headers: { apikey: chave, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({
      usuario_id: usuario.id,
      itens: lista.map(({ id, nome, tam, qtd, preco }) => ({ id, nome, tam, qtd, preco })),
      endereco: entrega,
      frete_nome: frete.nome,
      frete_centavos: frete.centavos,
      total_centavos: total,
    }),
  });

  // 4. Cria o pagamento no Mercado Pago (cartão e Pix são digitados lá, não no site)
  const pref = await L.chamar("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({
      external_reference: pedido.id,
      items: lista.map((p) => ({ id: p.id, title: p.nome + " (" + p.tam + ")", quantity: p.qtd, currency_id: "BRL", unit_price: p.preco / 100 })),
      shipments: { mode: "not_specified", cost: frete.centavos / 100 },
      back_urls: { success: site + "/?pagamento=sucesso", pending: site + "/?pagamento=pendente", failure: site + "/?pagamento=falhou" },
      auto_return: "approved",
      // Pedido com desconto no Pix só aceita Pix no Mercado Pago
      ...(pix === true ? { payment_methods: { excluded_payment_types: [{ id: "credit_card" }, { id: "debit_card" }, { id: "ticket" }] } } : {}),
      notification_url: site + "/api/webhook?source_news=webhooks",
    }),
  });
  res.status(200).json({ url: pref.init_point });
});
