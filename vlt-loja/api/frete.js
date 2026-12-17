const { lerItens, lerCep, cotar, rota } = require("./_lib");

module.exports = rota(async (req, res) => {
  const { cep, itens } = req.body || {};
  res.status(200).json({ opcoes: await cotar(lerCep(cep), lerItens(itens)) });
});
