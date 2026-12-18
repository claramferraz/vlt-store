// Página "Meus pedidos": pagamento e entrega. Usa sb, $, reais e meusPedidos do index.html.
(()=>{
const css=document.createElement("link");css.rel="stylesheet";css.href="css/pedidos.css";document.head.appendChild(css);
const PAG={"aguardando pagamento":["Aguardando pagamento",""],pendente:["Pagamento em análise",""],pago:["Pagamento aprovado","ok"],recusado:["Pagamento recusado","ruim"],cancelado:["Pedido cancelado","ruim"],estornado:["Pagamento estornado","ruim"],conferir:["Pagamento em conferência",""]};
const ETAPAS=["Pedido recebido","Pagamento aprovado","Em preparação","Enviado","Entregue"];
const ENVIO={"aguardando envio":1,"em preparação":2,"pronto para retirar":3,"enviado":3,"entregue":4};
const ETAPAS_LOJA=["Pedido recebido","Pagamento aprovado","Em preparação","Pronto para retirar","Retirado"];
const naLoja=p=>String(p.frete_nome||"").startsWith("Retirar");
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
const loja=[".hero","#colecao","#loja","#contato"];let aviso="";

const sec=el("section");sec.id="mp";sec.hidden=true;
sec.innerHTML='<div class="w"><a href="#colecao">← Voltar à loja</a><h2>Meus pedidos</h2><p id="mpmsg" role="status"></p><button class="sec" id="mpatualizar">Atualizar</button><div id="mplista"></div></div>';
document.querySelector("footer").before(sec);
const bt=el("a","btn sec","Meus pedidos");bt.href="#meus-pedidos";bt.id="bmp";
document.querySelector(".acoes").prepend(bt);
$("mpatualizar").onclick=()=>carregar();

window.meusPedidos=async()=>{$("pedidos").innerHTML='<a class="btn sec" href="#meus-pedidos" style="width:100%;text-align:center;margin-top:16px">Ver meus pedidos</a>';
  $("pedidos").querySelector("a").onclick=()=>$("conta").close()};

function cartao(p){
  const c=el("article","pd"),h=el("header"),[txt,cls]=PAG[p.status]||[p.status,""];
  const t=el("div");t.append(el("strong",null,"Pedido "+p.id.slice(0,8).toUpperCase()),el("br"),el("small",null,new Date(p.criado_em).toLocaleString("pt-BR")));
  h.append(t,el("span","st "+cls,txt));c.append(h);
  const parado=["recusado","cancelado","estornado"].includes(p.status)||p.envio_status==="cancelado";
  if(!parado){const ol=el("ol","passos"),n=p.status==="pago"?(ENVIO[p.envio_status]??1):0;
    (naLoja(p)?ETAPAS_LOJA:ETAPAS).forEach((e,i)=>ol.append(el("li",i<=n?"feito":"",e)));c.append(ol)}
  else c.append(el("p",null,p.envio_status==="cancelado"?"Envio cancelado. Fale com a loja pelo WhatsApp.":"Este pedido não será enviado."));
  if(p.status==="aguardando pagamento")c.append(el("small",null,"Se você já pagou, a confirmação pode levar alguns minutos."));
  const ul=el("ul");(p.itens||[]).forEach(i=>ul.append(el("li",null,`${i.qtd}× ${i.nome} (${i.tam}) · ${reais(i.preco*i.qtd)}`)));c.append(ul);
  c.append(el("p",null,`Frete: ${p.frete_nome} · ${reais(p.frete_centavos)} · Total: ${reais(p.total_centavos)}`));
  const e=p.endereco||{};if(naLoja(p)){c.append(el("small",null,"Retirada na loja: Estr. do Arraial, 2273 · Tamarineira, Recife. Segunda a sexta, 9h às 19h; sábado, 9h às 17h."));
    if(p.status==="pago"&&!["entregue","cancelado"].includes(p.envio_status)){const r=el("div","rastreio");r.append("Código de retirada: ",el("strong",null,p.id.slice(-6).toUpperCase())," · mostre na loja");c.append(r)}}
  else c.append(el("small",null,`Entrega: ${e.rua||""}, ${e.numero||""} ${e.complemento||""} · ${e.bairro||""} · ${e.cidade||""}/${e.uf||""} · CEP ${e.cep||""}`));
  if(p.rastreio){const r=el("div","rastreio");r.append("Código de rastreio: ",el("strong",null,p.rastreio)," ");
    const cp=el("button","sec","Copiar");cp.style.padding="2px 10px";cp.onclick=()=>{navigator.clipboard?.writeText(p.rastreio);cp.textContent="Copiado"};
    const a=el("a",null," Rastrear no Melhor Rastreio");a.href="https://melhorrastreio.com.br";a.target="_blank";a.rel="noopener";
    r.append(cp,a);c.append(r)}
  if(p.atualizado_em){const u=el("p");u.append(el("small",null,"Atualizado em "+new Date(p.atualizado_em).toLocaleString("pt-BR")));c.append(u)}
  return c}

async function carregar(){
  const msg=$("mpmsg"),lista=$("mplista");
  if(typeof sb==="undefined"||!sb){msg.textContent="Carregando...";return setTimeout(carregar,400)}
  const s=(await sb.auth.getSession()).data.session;lista.textContent="";
  if(!s){msg.textContent="Entre na sua conta para ver seus pedidos.";const b=el("button",null,"Entrar");b.id="mpentrar";b.onclick=()=>$("bconta").click();lista.append(b);return}
  msg.textContent="Carregando...";
  const {data,error}=await sb.from("pedidos").select("id,criado_em,itens,endereco,frete_nome,frete_centavos,total_centavos,status,envio_status,rastreio,atualizado_em").order("criado_em",{ascending:false}).limit(30);
  if(error){msg.textContent="Não foi possível carregar os pedidos. Tente de novo.";return}
  msg.textContent=data.length?aviso:"Você ainda não fez nenhum pedido.";data.forEach(p=>lista.append(cartao(p)))}

function rota(){
  const ver=location.hash==="#meus-pedidos";sec.hidden=!ver;
  loja.forEach(q=>{const x=document.querySelector(q);if(x)x.hidden=ver});
  if(ver){$("sacola").classList.remove("aberta");scrollTo(0,0);carregar()}}
addEventListener("hashchange",rota);
const volta=new URLSearchParams(location.search).get("pagamento");
if(volta==="sucesso"||volta==="pendente"){history.replaceState(null,"",location.pathname+"#meus-pedidos");
  aviso="Pedido recebido! Acompanhe abaixo o pagamento e a entrega.";setTimeout(()=>$("sacola").classList.remove("aberta"),1200)}
rota();
let ultimo=null;setInterval(async()=>{if(sec.hidden||!sb)return;const s=(await sb.auth.getSession()).data.session;
  if((s&&s.user.id)!==ultimo){ultimo=s&&s.user.id;carregar()}},1500);
})();
