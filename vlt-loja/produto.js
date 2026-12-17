// Detalhe da peça: etiquetas, preço, tamanhos, sacola e disponibilidade na loja. Tamanho ideal, medidas e a abertura pelo clique ficam em detalhes.js.
// Usa produtos, reais e $ do index.html. Abre ao clicar na foto ou no nome de uma peça.
(()=>{
const css=document.createElement("link");css.rel="stylesheet";css.href="produto.css";document.head.appendChild(css);
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ANTIGOS=["v-festa","v-drapeado","v-fluido","v-casual","b-assim","b-renda","brincos","colar"];
const foto=id=>id.includes("/")?id:`https://images.unsplash.com/photo-${id}?w=900&h=1200&fit=crop&q=75&auto=format`;
const tipo=p=>p.cat==="Vestidos"?`Vestido ${p.sub==="Festa"?"de festa":"casual"}`:p.cat==="Semijoias"?"Semijoia":p.cat.replace("Partes","Parte");
document.body.insertAdjacentHTML("beforeend",`<dialog id="produto" aria-labelledby="pnome">
<button type="button" class="px" aria-label="Fechar">×</button>
<div class="pf"><img id="pimg" alt=""></div>
<div class="pi"><div id="pv0">
 <div class="ptags" id="ptags"></div><h2 id="pnome"></h2>
 <div class="ppreco"><strong id="ppreco"></strong><span id="pparc"></span></div>
 <p class="pcb">${ic("M4 4v5h5M4.6 13a8 8 0 1 0 1.8-7.5L4 9M12 6.5v11M14.6 9.2c-.5-.9-1.5-1.4-2.6-1.4-1.4 0-2.5.8-2.5 2s1.1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1.2 0-2.2-.6-2.7-1.5")}<span id="pcb"></span><button type="button" class="link" id="pcond" aria-expanded="false">*condições de teste</button></p>
 <p class="pnota" id="pcondtxt" hidden>Exemplo para a proposta: a VLT Store ainda não tem programa de cashback. No modo de teste nada é cobrado nem creditado.</p>
 <div id="pgrade"><p class="plt">Tamanho: <b id="ptamtxt"></b></p><div class="ptams" id="ptams" role="group" aria-label="Tamanhos"></div>
 <p id="perro" role="alert"></p>
 <div class="pfer"><button type="button" id="pideal">${ic("M12 8.2a2 2 0 1 1 2-2c0 1.2-2 1.4-2 2.6L3.4 14.6a1 1 0 0 0 .6 1.8h16a1 1 0 0 0 .6-1.8L12 8.8")}Tamanho ideal</button><button type="button" id="pmedbt">${ic("M3 16.5 16.5 3 21 7.5 7.5 21zM7 12.5l2 2M10 9.5l2 2M13 6.5l2 2")}Tabela de medidas</button></div></div>
 <button type="button" id="padd">Adicionar à sacola</button>
 <a class="btn sec ploja" id="ploja" target="_blank" rel="noopener">${ic("M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 7.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5")}Tem na loja? Consulte disponibilidade</a>
</div></div></dialog>`);
const dlg=$("produto");let i=-1,tam="";
const ver=n=>{dlg.querySelectorAll(".pi>div").forEach((v,k)=>v.hidden=k!==n);const pi=dlg.querySelector(".pi");pi.scrollTop=0;if(n)dlg.scrollTop=pi.offsetTop};
function wa(){const p=produtos[i],t=tam&&tam!=="Único"?` no tamanho ${tam}`:"";
 $("ploja").href="https://wa.me/5581992335408?text="+encodeURIComponent(`Olá! A peça "${p.nome}"${t} está disponível na loja da Estrada do Arraial?`)}
function escolher(t){tam=t;$("ptamtxt").textContent=t;$("perro").textContent="";
 $("ptams").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.textContent===t));wa()}
function abrir(n){i=n;const p=produtos[i];tam="";ver(0);
 const ci=document.querySelector(`#grade [data-add="${n}"]`)?.closest(".card")?.querySelector("img");dlg.querySelector(".pf").style.backgroundImage=ci?`url("${ci.src}")`:"";$("pimg").removeAttribute("src");$("pimg").src=foto(p.foto||"");$("pimg").alt=p.nome;
 $("ptags").replaceChildren();[[!ANTIGOS.includes(p.id)&&"Novidade",""],[tipo(p),"c"]].forEach(([t,c])=>{if(t){const s=document.createElement("span");s.textContent=t;s.className=c;$("ptags").append(s)}});
 $("pnome").textContent=p.nome;$("ppreco").textContent=reais(p.preco);
 const x=p.preco>=30000?3:2;$("pparc").innerHTML=`ou em ${x}x de <b>${reais(p.preco/x)}</b> <small>sem juros</small>`;
 $("pcb").textContent=`Ganhe até ${reais(Math.round(p.preco/10))} de cashback`;$("pcondtxt").hidden=true;$("pcond").setAttribute("aria-expanded",false);
 const unico=p.tam.length===1;$("pgrade").hidden=unico;
 $("ptams").replaceChildren(...p.tam.map(t=>{const b=document.createElement("button");b.type="button";b.textContent=t;b.setAttribute("aria-pressed",false);b.setAttribute("aria-label","Tamanho "+t);b.onclick=()=>escolher(t);return b}));
 $("ptamtxt").textContent="escolha um tamanho";$("perro").textContent="";if(unico)tam=p.tam[0];wa();
 if(!dlg.open)dlg.showModal();dlg.querySelector(".pi").scrollTop=0}
$("padd").onclick=()=>{if(!tam){$("perro").textContent="Escolha um tamanho para continuar.";return}
 if(!$("t"+i))mostrar("Tudo");$("t"+i).value=tam;dlg.close();document.querySelector(`#grade [data-add="${i}"]`).click()};
$("pcond").onclick=()=>{const t=$("pcondtxt");t.hidden=!t.hidden;$("pcond").setAttribute("aria-expanded",!t.hidden)};
dlg.querySelector(".px").onclick=()=>dlg.close();
dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
window.vltPeca={peca:()=>produtos[i],abrir,escolher,ver,dlg};
})();
