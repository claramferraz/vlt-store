// Código compartilhado pelas funções. As chaves secretas ficam nas variáveis de ambiente da Vercel.
const produtos = require("../catalogo.json");

const SUPABASE_URL = "https://ibsttooewdncuthyypmx.supabase.co";
const SUPABASE_PUBLICA = "sb_publishable_EZswIcLlYlzCQ2U2EXNOgg_znpQnPPZ";
const CEP_ORIGEM = "52050020";
const ME_URL = "https://sandbox.melhorenvio.com.br"; // ambiente de TESTE

class Erro extends Error {
  constructor(status, mensagem) { super(mensagem); this.status = status; }
}

function env(nome) {
  if (!process.env[nome]) throw new Erro(503, "A loja ainda não foi configurada (" + nome + ").");
  return process.env[nome];
}

async function chamar(url, opcoes) {
  const r = await fetch(url, opcoes);
  const texto = await r.text();
  if (!r.ok) {
    console.error(url, r.status, texto.slice(0, 500));
    throw new Erro(502, "Um serviço externo não respondeu. Tente novamente.");
  }
  return texto ? JSON.parse(texto) : null;
}

// Os preços vêm sempre do catálogo no servidor, nunca do navegador.
function lerItens(itens) {
  if (!Array.isArray(itens) || !itens.length || itens.length > 20) throw new Erro(400, "Sacola inválida.");
  return itens.map((i) => {
    const p = produtos.find((x) => x.id === i.id);
    const qtd = Number(i.qtd);
    if (!p || !p.tam.includes(i.tam) || !Number.isInteger(qtd) || qtd < 1 || qtd > 10) {
      throw new Erro(400, "Há um item inválido na sacola.");
    }
    return { ...p, tam: i.tam, qtd };
  });
}

function lerCep(cep) {
  const n = String(cep || "").replace(/\D/g, "");
  if (n.length !== 8) throw new Erro(400, "CEP inválido.");
  return n;
}

async function cotar(cep, itens) { return require("./_beneficios").frete(itens, await cotarME(cep, itens)); }
async function cotarME(cep, itens) {
  const lista = await chamar(ME_URL + "/api/v2/me/shipment/calculate", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + env("ME_TOKEN"),
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": "VLT Store teste (" + env("ME_EMAIL") + ")",
    },
    body: JSON.stringify({
      from: { postal_code: CEP_ORIGEM },
      to: { postal_code: cep },
      products: itens.map((p) => ({
        id: p.id + "-" + p.tam, width: p.largura, height: p.altura, length: p.comprimento,
        weight: p.peso, insurance_value: p.preco / 100, quantity: p.qtd,
      })),
    }),
  });
  const ok = [].concat(lista).filter((s) => !s.error && Number(s.custom_price || s.price) > 0); if (!ok.length && ME_URL.includes("sandbox")) return [{ id: "teste", nome: "Frete de teste (Melhor Envio fora do ar)", centavos: 2500, dias: 7 }]; return ok
    .filter((s) => !s.error && Number(s.custom_price || s.price) > 0)
    .map((s) => ({
      id: s.id,
      nome: (s.company ? s.company.name + " " : "") + s.name,
      centavos: Math.round(Number(s.custom_price || s.price) * 100),
      dias: s.custom_delivery_time || s.delivery_time,
    }));
}

function rota(fn) {
  return async (req, res) => {
    if (req.method !== "POST") return res.status(405).json({ erro: "Método não permitido." });
    try {
      await fn(req, res);
    } catch (e) {
      if (!e.status) console.error(e);
      res.status(e.status || 500).json({ erro: e.status ? e.message : "Erro inesperado." });
    }
  };
}

module.exports = { SUPABASE_URL, SUPABASE_PUBLICA, Erro, env, chamar, lerItens, lerCep, cotar, rota };
