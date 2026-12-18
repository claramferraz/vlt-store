// Benefícios da barra do topo, aplicados no servidor: frete grátis, retirada na loja e desconto no Pix.
const FRETE_GRATIS = 39900; // centavos: pedidos a partir de R$ 399 em peças
const PIX = 0.05; // 5% de desconto nas peças pagas com Pix

const subtotal = (itens) => itens.reduce((s, p) => s + p.preco * p.qtd, 0);
const precoPix = (centavos) => Math.round(centavos * (1 - PIX));

// Recebe as opções do Melhor Envio e devolve a lista final que a cliente vê.
function frete(itens, opcoes) {
  const lista = opcoes.map((o) => ({ ...o }));
  if (subtotal(itens) >= FRETE_GRATIS && lista.length) {
    const i = lista.reduce((m, o, k) => (o.centavos < lista[m].centavos ? k : m), 0);
    lista[i].centavos = 0;
    lista[i].nome += " · frete grátis";
  }
  return [{ id: "loja", nome: "Retirar na loja · Tamarineira, Recife (pronto em até 2h no horário da loja)", centavos: 0, dias: 0 }, ...lista];
}

module.exports = { FRETE_GRATIS, PIX, subtotal, precoPix, frete };
