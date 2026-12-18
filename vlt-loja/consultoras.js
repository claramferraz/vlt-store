// Consultoras a um toque (melhoria 6): cartões no atendimento, botão fixo de WhatsApp e atalho dentro da peça.
// A mensagem já vai com a peça, o tamanho e o link. "Atendendo agora" segue o horário da loja (hora de Recife).
(()=>{
const EQUIPE=[
 {nome:"Ana",cargo:"Consultora",esp:"Vestidos de festa",fone:"5581992335408"},
 {nome:"Carol",cargo:"Consultora",esp:"Casual e semijoias",fone:"5581997307077"},
 {nome:"Rebeca",cargo:"Gerente",esp:"Trocas e pedidos",fone:"5581994076721"}];
const HORA={1:[9,19],2:[9,19],3:[9,19],4:[9,19],5:[9,19],6:[9,17]}; // seg a sex 9h–19h, sáb 9h–17h
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};

function agora(){const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Recife",weekday:"short",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 return {dia:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(p.weekday),h:+p.hour+(+p.minute)/60}}
function status(){const {dia,h}=agora(),hj=HORA[dia];
 if(hj&&h>=hj[0]&&h<hj[1])return {on:true,txt:"Atendendo agora"};
 if(hj&&h<hj[0])return {on:false,txt:`Responde hoje a partir das ${hj[0]}h`};
 for(let k=1;k<=7;k++){const d=(dia+k)%7;if(HORA[d])return {on:false,txt:`Responde ${k===1?"amanhã":["dom.","seg.","ter.","qua.","qui.","sex.","sáb."][d]} a partir das ${HORA[d][0]}h`}}}

function mensagem(c){const dlg=$("produto"),p=dlg&&dlg.open&&window.vltPeca?.peca();
 if(p){const t=$("ptamtxt")?.textContent,tam=p.tam.includes(t)&&t!=="Único"?`, no tamanho ${t}`:"";
  return `Olá, ${c.nome}! Vi no site a peça "${p.nome}"${tam}. Pode me ajudar? ${location.origin}/#peca=${p.id}`}
 return `Olá, ${c.nome}! Vim pelo site da VLT Store e queria ajuda para escolher uma peça.`}
const link=c=>`https://wa.me/${c.fone}?text=`+encodeURIComponent(mensagem(c));
function abrirWa(c,e){e.preventDefault();window.open(link(c),"_blank","noopener")}

// 1. Cartões na seção Atendimento
const sec=document.querySelector("#contato .w");
if(sec){const st=status();sec.replaceChildren(el("h2",null,"Fale com uma consultora"));
 const g=el("div","consult");
 EQUIPE.forEach(c=>{const a=el("a","ccard");a.href=link(c);a.target="_blank";a.rel="noopener";a.onclick=e=>abrirWa(c,e);
  const s=el("span","cst"+(st.on?" on":""));s.append(el("i"),st.txt);
  a.append(el("span","ini",c.nome[0]),el("b",null,c.nome),el("span","esp",`${c.cargo} · ${c.esp}`),s);
  a.setAttribute("aria-label",`Falar com ${c.nome} pelo WhatsApp, ${c.esp}. ${st.txt}`);g.append(a)});
 sec.append(g,el("p","cnota","A conversa abre no WhatsApp. Se estiver vendo uma peça, a mensagem já vai com ela, o tamanho e o link."))}

// 2. Botão fixo de WhatsApp com a escolha da consultora
const fab=el("button");fab.id="wafab";fab.type="button";fab.setAttribute("aria-label","Falar com uma consultora pelo WhatsApp");fab.setAttribute("aria-expanded","false");fab.setAttribute("aria-controls","wapop");
fab.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2l-.4-.3z"/></svg>';
const pop=el("div");pop.id="wapop";pop.hidden=true;pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Escolha uma consultora");
pop.append(el("h3",null,"Fale com uma consultora"));
EQUIPE.forEach(c=>{const a=el("a");a.href=link(c);a.target="_blank";a.rel="noopener";a.onclick=e=>abrirWa(c,e);
 const t=el("span");t.append(el("b",null,c.nome));t.append(el("small",null,`${c.cargo} · ${c.esp}`));a.append(el("span","ini",c.nome[0]),t);pop.append(a)});
const ps=el("p","cnota",status().txt);ps.style.cssText="margin:10px 0 0;font-size:12px";pop.append(ps);
document.body.append(pop,fab);
const mostrarPop=v=>{pop.hidden=!v;fab.setAttribute("aria-expanded",v)};
fab.onclick=()=>mostrarPop(pop.hidden);
document.addEventListener("click",e=>{if(!pop.hidden&&!pop.contains(e.target)&&e.target!==fab&&!fab.contains(e.target))mostrarPop(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!pop.hidden){mostrarPop(false);fab.focus()}});

// 3. Dentro da peça (a janela cobre o botão fixo): atalho para as consultoras, com a peça na mensagem
const loja=$("ploja");
if(loja){const d=el("p","pconsult");d.append(el("span",null,"Dúvidas? Fale com"));
 EQUIPE.forEach(c=>{const a=el("a",null,c.nome);a.href="#";a.onclick=e=>abrirWa(c,e);a.setAttribute("aria-label",`Falar com ${c.nome} pelo WhatsApp sobre esta peça`);d.append(a)});
 loja.after(d)}

// 4. Link da peça (#peca=id), usado nas mensagens: abre a peça quando o catálogo carregar
function abrirAlvo(){const alvo=(location.hash.match(/^#peca=([\w-]+)/)||[])[1];if(!alvo)return;let n=0;
 const t=setInterval(()=>{const k=typeof produtos!=="undefined"?produtos.findIndex(p=>p.id===alvo):-1;
 if(k>=0&&window.vltPeca&&document.querySelector("#grade .card")){clearInterval(t);window.vltPeca.abrir(k)}else if(++n>40)clearInterval(t)},250)}
abrirAlvo();addEventListener("hashchange",abrirAlvo);
})();
