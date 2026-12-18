// Barra de benefícios no topo e os benefícios na sacola: 5% OFF no Pix, frete grátis a partir de R$ 399 e retirada na loja.
// Os mesmos valores são aplicados no servidor (api/_beneficios.js). Usa $, reais, sacola, produto, opcoes, api, aviso e sb do index.html.
(()=>{
const FRETE_GRATIS=39900,PIX=.05;
const precoPix=c=>Math.round(c*(1-PIX));

// 1. Barra do topo
const barra=document.querySelector(".aviso");
if(barra){
 barra.classList.add("benef");barra.setAttribute("role","note");barra.setAttribute("aria-label","Benefícios");
 barra.innerHTML="<span>5% OFF no Pix</span><span>Frete grátis acima de R$ 399</span><span>Retire na loja em Recife em 2h</span><small>Modo de teste: nada é cobrado nem enviado</small>";
 const itens=[...barra.querySelectorAll("span")];let k=0;itens[0].classList.add("on");
 setInterval(()=>{itens[k].classList.remove("on");k=(k+1)%itens.length;itens[k].classList.add("on")},4000);
}

// 2. Sacola: quanto falta para o frete grátis e forma de pagamento
$("itens").insertAdjacentHTML("afterend",'<div id="fgratis" aria-live="polite"></div>');
$("nome").closest("label").insertAdjacentHTML("afterend",'<label>Celular com DDD do estado (WhatsApp)<input id="telefone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(81) 99999-9999" required></label><p class="tnota">O DDD é o código de 2 números do seu estado (ex.: 81 em Pernambuco). Usamos só para avisar sobre este pedido.</p>');
$("total").insertAdjacentHTML("beforebegin",`<fieldset id="pgto"><legend>Forma de pagamento</legend>
<label><input type="radio" name="pgto" value="pix" checked> Pix <b>5% OFF nas peças</b></label>
<label><input type="radio" name="pgto" value="cartao"> Cartão e outros meios</label></fieldset>`);
const ehPix=()=>document.querySelector('input[name="pgto"]:checked')?.value==="pix";
const subtotal=()=>sacola.reduce((t,s)=>t+(produto(s.id)?.preco||0),0);

function faixa(){const sub=subtotal(),f=$("fgratis");
 if(!sacola.length){f.innerHTML="";return}
 const falta=FRETE_GRATIS-sub,pct=Math.min(100,Math.round(sub/FRETE_GRATIS*100));
 f.innerHTML=(falta>0?`Faltam <b>${reais(falta)}</b> para o frete grátis`:"<b>Você ganhou frete grátis</b>")+`<div class="barra" aria-hidden="true"><i style="width:${pct}%"></i></div>`}

window.total=function(){
 const sub=subtotal(),desc=ehPix()?sacola.reduce((t,s)=>{const p=produto(s.id);return p?t+p.preco-precoPix(p.preco):t},0):0;
 const f=opcoes.find(o=>String(o.id)===$("frete").value);
 $("total").innerHTML=`Peças: ${reais(sub)}`+(desc?` · <span class="desc">Desconto Pix: −${reais(desc)}</span>`:"")+
  (f?` · Frete: ${f.centavos?reais(f.centavos):"grátis"} · <b>Total: ${reais(sub-desc+f.centavos)}</b>`:"");
 $("pagar").textContent=ehPix()?"Gerar código Pix":"Pagar com Mercado Pago"};
const antes=window.atualizar;
window.atualizar=function(){antes();faixa()};
document.querySelectorAll('input[name="pgto"]').forEach(r=>r.onchange=total);
$("frete").onchange=()=>total();

const rotulo=f=>`${f.nome}${f.centavos?" · "+reais(f.centavos):f.nome.includes("grátis")?"":" · grátis"}${f.id==="loja"?"":` · ${f.dias} dias úteis`}`;
$("calc").onclick=async()=>{
 limparFrete();aviso("Calculando...");$("calc").disabled=true;
 try{
  const d=await api("frete",{cep:$("cep").value,itens:itensApi()});
  opcoes=d.opcoes;
  if(!opcoes.length)throw new Error("Não há envio disponível para este CEP.");
  $("frete").replaceChildren(...opcoes.map(f=>{const o=document.createElement("option");o.value=f.id;o.textContent=rotulo(f);return o}));
  const barato=opcoes.filter(f=>f.id!=="loja").sort((a,b)=>a.centavos-b.centavos)[0];if(barato)$("frete").value=barato.id;
  total();aviso("");
 }catch(e){aviso(e.message)}
 $("calc").disabled=false};

$("compra").onsubmit=async e=>{
 e.preventDefault();
 const s=sb&&(await sb.auth.getSession()).data.session;
 if(!s){aviso("Entre na sua conta para comprar.");$("bconta").click();return}
 $("pagar").disabled=true;aviso(ehPix()?"Gerando o código Pix...":"Abrindo o pagamento...");
 const endereco=Object.fromEntries(["cep","nome","telefone","rua","numero","complemento","bairro","cidade","uf"].map(i=>[i,$(i).value]));
 try{
  const d=await api("pedido",{itens:itensApi(),endereco,freteId:$("frete").value,pix:ehPix()},s.access_token);
  if(d.pix&&window.vltPix){aviso("");$("pagar").disabled=false;vltPix(d.pix);return}
  location.href=d.url;
 }catch(err){aviso(err.message);$("pagar").disabled=false}};

faixa();total();
})();
