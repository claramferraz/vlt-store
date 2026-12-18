// Visual da vitrine: menu com categorias, ícones, busca e título da coleção. O banner fica em banner.js.
// Usa mostrar() e $ do index.html. Os botões originais (Entrar, Sacola, Meus pedidos) continuam na página, escondidos.
(()=>{
const css=document.createElement("link");css.rel="stylesheet";css.href="css/visual.css";document.head.appendChild(css);
const bj=document.createElement("script");bj.src="js/busca.js";bj.defer=true;document.head.appendChild(bj);
const svg=(d,vb="0 0 24 24",c="")=>`<svg viewBox="${vb}" class="${c}" aria-hidden="true"><path d="${d}"/></svg>`;
const V=svg("M2 4.5l4 4 4-4","0 0 12 12","v");
const ICO={
 busca:"M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13M15.3 15.3 21 21",
 pedidos:"M4 7.5 12 3.5l8 4v9l-8 4-8-4zM4 7.5l8 4 8-4M12 11.5v9",
 conta:"M12 3.5a3.8 3.8 0 1 1 0 7.6a3.8 3.8 0 1 1 0-7.6M5 21v-2a4.5 4.5 0 0 1 4.5-4.5h5A4.5 4.5 0 0 1 19 19v2z",
 sacola:"M5 8.5h14l-1.2 12.5H6.2zM9 8.5V7a3 3 0 0 1 6 0v1.5"};

// Cabeçalho: menu central e ícones à direita
const cab=document.querySelector("body>header>.w");
const link=(v,t)=>`<a href="#colecao" data-v="${v}">${t}</a>`;
cab.querySelector(".logo").insertAdjacentHTML("afterend",`<div id="menu" role="navigation" aria-label="Categorias">
 ${link("Tudo","Novidades")}
 <div class="grupo">${link("Vestidos","Vestidos "+V)}<div class="sub">${link("Vestidos:Festa","Vestidos de festa")}${link("Vestidos:Casual","Vestidos casuais")}${link("Vestidos","Todos os vestidos")}</div></div>
 ${link("Partes de cima","Partes de cima")}${link("Partes de baixo","Partes de baixo")}${link("Semijoias","Semijoias")}
 <a href="#loja">A loja</a><a href="#contato">Atendimento</a></div>
<div class="icones">
 <button type="button" id="ibusca" aria-label="Buscar" aria-expanded="false" title="Buscar">${svg(ICO.busca)}</button>
 <a href="#meus-pedidos" aria-label="Meus pedidos" title="Meus pedidos">${svg(ICO.pedidos)}</a>
 <button type="button" id="iconta" aria-label="Entrar" title="Entrar">${svg(ICO.conta)}</button>
 <button type="button" id="isacola" aria-label="Sacola" title="Sacola">${svg(ICO.sacola)}<span class="n" id="iqtd">0</span></button>
</div>
<div id="busca" hidden><input type="search" id="qbusca" placeholder="Buscar: vestido vermelho, saia longa, brinco..." aria-label="Buscar peças"></div>`);
$("iconta").onclick=()=>$("bconta").click();
$("isacola").onclick=()=>$("abrir").click();
const espelho=()=>{if($("iqtd").textContent!==$("qtd").textContent)$("iqtd").textContent=$("qtd").textContent;const c=$("bconta").textContent.trim()||"Entrar";$("iconta").title=c;$("iconta").setAttribute("aria-label",c);$("isacola").setAttribute("aria-label",`Sacola, ${$("qtd").textContent} peças`)};
new MutationObserver(espelho).observe(document.querySelector("body>header"),{subtree:true,childList:true,characterData:true});espelho();

// Título, busca e destaque da categoria escolhida
const tit=$("colecao").querySelector("h2"),qb=$("qbusca"),norm=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
let escolha="Tudo";addEventListener("DOMContentLoaded",()=>{if(document.querySelector("#grade .card"))mostrar(escolha)});
const base=window.mostrar;
window.mostrar=function(e){if(e)escolha=String(e);base(e);ajustar()};
function ajustar(){
 const q=norm(qb.value.trim());let n=0;
 document.querySelectorAll("#grade .card").forEach(c=>{const ok=!q||(window.vltBusca?vltBusca(c,qb.value):norm(c.textContent).includes(q));c.hidden=!ok;if(ok)n++});
 let s=$("semres");if(!s){s=document.createElement("p");s.id="semres";s.style.textAlign="center";$("grade").after(s)}
 s.replaceChildren();if(q&&!n)semRes(s,"Nenhuma peça encontrada para “"+qb.value.trim()+"”.","Ver todas as peças");
 const nomes={"Tudo":"Novidades","Vestidos":"Vestidos","Vestidos:Todos":"Vestidos","Vestidos:Festa":"Vestidos de festa","Vestidos:Casual":"Vestidos casuais"};
 tit.textContent=q?`Busca | ${qb.value.trim()}`:`Coleção | ${nomes[escolha]||escolha}`;
 document.querySelectorAll(".cats a,#menu a[data-v]").forEach(a=>a.setAttribute("aria-current",!q&&a.dataset.v===escolha));
}
const naPg=()=>location.hash==="#meus-pedidos";function semRes(box,msg,rot,extra){const p=document.createElement("p");p.textContent=msg;p.style.margin="0 0 16px";const a=document.createElement("a");a.className="btn";a.href="#colecao";a.dataset.v="Tudo";a.textContent=rot;box.append(p,a);if(extra)box.append(" ",extra)}function pedidos(){const q=norm(qb.value.trim()),cs=[...document.querySelectorAll("#mplista .pd")];let n=0;cs.forEach(c=>{const ok=!q||norm(c.textContent).includes(q);c.hidden=!ok;if(ok)n++});let m=$("mpsem");if(!m){m=document.createElement("div");m.id="mpsem";m.style.cssText="text-align:center;padding:40px 0";$("mplista").after(m)}m.replaceChildren();if(q&&cs.length&&!n){const b=document.createElement("a");b.className="btn sec";b.href="#colecao";b.textContent="Procurar no catálogo";semRes(m,"Nenhum pedido encontrado para “"+qb.value.trim()+"”.","Voltar ao catálogo",b)}}function buscar(){qb.placeholder=naPg()?"Buscar nos meus pedidos: peça, número do pedido...":"Buscar: vestido vermelho, saia longa, brinco...";if(naPg())pedidos();else if(escolha!=="Tudo"&&qb.value.trim())mostrar("Tudo");else ajustar()}qb.addEventListener("input",buscar);addEventListener("hashchange",()=>{buscar();if(location.hash==="#colecao")$("colecao").scrollIntoView()});new MutationObserver(()=>naPg()&&pedidos()).observe($("mplista"),{childList:true});
$("ibusca").onclick=()=>{const b=$("busca"),abrir=b.hidden;b.hidden=!abrir;$("ibusca").setAttribute("aria-expanded",abrir);
 if(abrir){buscar();qb.focus();$(naPg()?"mp":"colecao").scrollIntoView({behavior:"smooth"})}else if(qb.value){qb.value="";buscar()}};
document.addEventListener("click",e=>{const a=e.target.closest("[data-v]");if(!a)return;
 if(qb.value){qb.value="";}mostrar(a.dataset.v);a.blur();
 setTimeout(()=>$("colecao").scrollIntoView({behavior:"smooth"}),30)});
})();
