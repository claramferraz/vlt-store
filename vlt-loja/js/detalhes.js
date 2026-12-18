// Abre a janela da peça (produto.js) ao clicar na foto ou no nome; tamanho ideal (3 passos) e tabela de medidas.
(()=>{
const {peca,abrir,escolher,ver,dlg}=window.vltPeca;
document.addEventListener("click",e=>{const f=e.target.closest(".card .foto,.card h3");if(!f)return;
 const b=f.closest(".card").querySelector("[data-add]");if(b)abrir(+b.dataset.add)});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches(".card .foto")){e.preventDefault();e.target.click()}});
const marcar=()=>document.querySelectorAll("#grade .card .foto:not([tabindex])").forEach(f=>{f.tabIndex=0;f.setAttribute("role","button");
 f.setAttribute("aria-label","Ver detalhes: "+(f.parentNode.querySelector("h3")||{}).textContent)});
marcar();new MutationObserver(marcar).observe($("grade"),{childList:true});
const MED={P:["84–88","66–70","92–96"],M:["88–94","70–76","96–102"],G:["94–100","76–82","102–108"]};
const volta='<button type="button" class="link pvolta">← Voltar à peça</button>';
dlg.querySelector(".pi").insertAdjacentHTML("beforeend",`<div id="pv1" class="pv" hidden>${volta}<div id="ppasso"></div>
 <div class="ppassos"><span class="ppontos"><i></i><i></i><i></i></span><span><button type="button" class="sec" id="pant">Voltar</button> <button type="button" id="pprox">Próximo</button></span></div></div>
<div id="pv2" class="pv pmed" hidden>${volta}<h3>Tabela de medidas</h3><p>Medidas do corpo, em centímetros.</p>
 <table><thead><tr><th>Tamanho</th><th>Busto</th><th>Cintura</th><th>Quadril</th></tr></thead><tbody id="pmedt"></tbody></table>
 <p class="pnota">Como medir: busto na parte mais cheia, cintura na parte mais fina e quadril na parte mais larga. São medidas de referência do projeto de teste; a loja deve confirmar as de cada peça.</p></div>`);
let passo=0,alt="",peso="",caim="";
const pts=[...dlg.querySelectorAll(".ppontos i")],P=$("ppasso");
function sugerir(){const imc=peso/((alt/100)**2),T=peca().tam,ord=["P","M","G"];
 let n=imc<20.5?0:imc<25?1:2;if(caim==="Mais justo")n--;if(caim==="Mais solto")n++;
 const s=ord[Math.max(0,Math.min(2,n))];return T.includes(s)?s:T[0]}
function etapa(){pts.forEach((x,k)=>x.className=k===passo?"on":"");$("pant").hidden=passo===0;const bt=$("pprox");
 if(passo===0){P.innerHTML=`<h3>Descubra o seu tamanho</h3><p>Coloque seus dados para ver qual tamanho deve ficar melhor em você.</p>
  <label><span>Altura</span><input id="palt" type="number" inputmode="numeric" min="130" max="210"> cm</label>
  <label><span>Peso</span><input id="ppeso" type="number" inputmode="numeric" min="35" max="180"> kg</label>
  <p class="pnota">Os dados ficam só nesta tela: nada é salvo nem enviado.</p>`;
  $("palt").value=alt;$("ppeso").value=peso;
  const ok=()=>{alt=$("palt").value;peso=$("ppeso").value;bt.disabled=!(alt>=130&&alt<=210&&peso>=35&&peso<=180)};
  $("palt").oninput=$("ppeso").oninput=ok;ok();bt.textContent="Próximo"}
 else if(passo===1){P.innerHTML=`<h3>Como você prefere o caimento?</h3><div class="op">${["Mais justo","Regular","Mais solto"].map(o=>`<button type="button" aria-pressed="${o===caim}">${o}</button>`).join("")}</div>`;
  P.querySelectorAll(".op button").forEach(b=>b.onclick=()=>{caim=b.textContent;P.querySelectorAll(".op button").forEach(x=>x.setAttribute("aria-pressed",x===b));bt.disabled=false});
  bt.disabled=!caim;bt.textContent="Ver resultado"}
 else{const s=sugerir();P.innerHTML=`<h3>Seu tamanho ideal</h3><div class="escala">${["P","M","G"].map(t=>`<span class="${t===s?"ok":""}${peca().tam.includes(t)?"":" nao"}">${t}${t===s?"<small>ideal</small>":""}</span>`).join("")}</div><div class="chips"><span>${alt} cm</span><span>${peso} kg</span><span>${caim}</span></div>
  <p class="pnota rnota">Estimativa por altura e peso</p>`;
  bt.disabled=false;bt.textContent="Escolher "+s}}
$("pprox").onclick=()=>{if(passo<2){passo++;etapa()}else{escolher(sugerir());ver(0)}};
$("pant").onclick=()=>{passo=Math.max(0,passo-1);etapa()};
$("pideal").onclick=()=>{passo=0;etapa();ver(1);$("palt").focus({preventScroll:true})};
$("pmedbt").onclick=()=>{$("pmedt").innerHTML=peca().tam.filter(t=>MED[t]).map(t=>`<tr><td>${t}</td>${MED[t].map(v=>`<td>${v}</td>`).join("")}</tr>`).join("");ver(2)};
dlg.querySelectorAll(".pvolta").forEach(b=>b.onclick=()=>ver(0));
})();
