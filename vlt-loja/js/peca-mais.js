// Página da peça completa (melhoria 4): fotos de detalhe, nota das clientes, "avise-me", como veste, composição,
// avaliações de quem comprou e "complete o look". Soma ao que produto.js e detalhes.js já mostram, sem tirar nada.
(()=>{
const {peca,abrir,dlg}=window.vltPeca;
const WA="5581992335408";
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const foto=(id,extra="")=>`https://images.unsplash.com/photo-${id}?w=900&h=1200&fit=crop&q=75&auto=format${extra}`;
const banco=()=>typeof sb!=="undefined"&&sb;
const quem=()=>typeof usuario!=="undefined"?usuario:null;

// Dados de caimento e composição (exemplo do projeto de teste: a loja confirma os de cada peça)
function ficha(p){const n=p.nome.toLowerCase();
 if(p.cat==="Semijoias")return {comp:"Banho de ouro 18k sobre latão",forro:null,cuid:"Guarde separada e seca. Evite perfume, água do mar e piscina.",caim:null,compr:null};
 const compr=/longo|longa|pantalona|calça/.test(n)?2:/midi/.test(n)?1:/curta|short/.test(n)?0:p.cat==="Partes de cima"?null:1;
 const caim=p.sub==="Festa"?0:/pantalona|amarração/.test(n)||p.sub==="Casual"?2:1;
 const comp=/linho/.test(n)?"Linho e viscose":/jeans/.test(n)?"Algodão com elastano":/tule/.test(n)?"Tule de poliamida, forro de poliéster":/bordado/.test(n)?"Poliéster com bordado":p.sub==="Festa"?"Crepe de poliéster com elastano":/camisa/.test(n)?"Viscose":"Viscose estampada";
 return {comp,forro:p.sub==="Festa"?"Sim, forrado":"Sem forro",cuid:"Lavar à mão em água fria. Não usar alvejante. Secar à sombra.",caim,compr}}

// Monta os blocos uma vez
const v0=$("pv0");
const nota=el("button","pnota5");nota.type="button";$("pnome").after(nota);
nota.onclick=()=>v0.querySelector(".pav").scrollIntoView({behavior:"smooth",block:"start"});
const avise=el("p","pavise");avise.innerHTML='Não achou seu tamanho? <a target="_blank" rel="noopener">Avise-me quando chegar</a>';
$("pgrade").querySelector(".pfer").after(avise);
const thumbs=el("div","pthumbs");thumbs.setAttribute("role","group");thumbs.setAttribute("aria-label","Fotos da peça");dlg.querySelector(".pf").append(thumbs);
const blocos=el("div");v0.append(blocos);
blocos.innerHTML=`<section class="pbloco pveste"><h3>Como veste</h3><div class="escv"></div></section>
<details class="pbloco pcomp"><summary>Composição e cuidados</summary><dl></dl><p class="pmini">Informações de exemplo do projeto de teste. A loja confirma as de cada peça.</p></details>
<section class="pbloco pav" id="pav"><h3>Avaliações</h3><div class="resumo"></div><ul></ul><div class="pavform"></div></section>
<section class="pbloco"><h3>Complete o look</h3><div class="plook"></div></section>`;

function escala(rot,pos,ops){const d=el("div","linha");ops.forEach(o=>d.append(el("span",null,o)));
 const i=el("i");i.style.left=["6%","50%","94%"][pos];d.append(i);d.setAttribute("aria-label",`${rot}: ${ops[pos]}`);return [el("span",null,rot),d]}

function preencher(){const p=peca();if(!p)return;const f=ficha(p);
 // fotos: a peça inteira e dois detalhes ampliados da mesma foto
 thumbs.replaceChildren();
 if(p.foto&&!p.foto.includes("/")){
  [["Foto",""],["Detalhe de cima","&crop=focalpoint&fp-x=.5&fp-y=.3&fp-z=1.8"],["Detalhe de baixo","&crop=focalpoint&fp-x=.5&fp-y=.72&fp-z=1.8"]].forEach(([r,x],k)=>{
   const b=el("button");b.type="button";b.setAttribute("aria-label",r);b.setAttribute("aria-pressed",k===0);b.style.backgroundImage=`url("${foto(p.foto,x).replace("w=900&h=1200","w=120&h=160")}")`;
   b.onclick=()=>{$("pimg").src=foto(p.foto,x);thumbs.querySelectorAll("button").forEach(y=>y.setAttribute("aria-pressed",y===b))};thumbs.append(b)})}
 // avise-me
 avise.hidden=p.tam.length===1;
 avise.querySelector("a").href=`https://wa.me/${WA}?text=`+encodeURIComponent(`Olá! Gostaria de ser avisada quando a peça "${p.nome}" chegar em outro tamanho. Meu tamanho é: `);
 // como veste
 const ev=blocos.querySelector(".escv");ev.replaceChildren();
 if(f.caim!=null)ev.append(...escala("Caimento",f.caim,["Justo","Regular","Solto"]));
 if(f.compr!=null)ev.append(...escala("Comprimento",f.compr,["Curto","Midi","Longo"]));
 blocos.querySelector(".pveste").hidden=!ev.children.length;
 // composição
 const dl=blocos.querySelector(".pcomp dl");dl.replaceChildren();
 [["Composição",f.comp],["Forro",f.forro],["Cuidados",f.cuid]].forEach(([a,b])=>{if(b){dl.append(el("dt",null,a),el("dd",null,b))}});
 blocos.querySelector(".pcomp").open=false;
 // complete o look: semijoias para roupas; roupas para semijoias
 const lista=produtos.map((x,k)=>({x,k})).filter(({x})=>x.id!==p.id&&(p.cat==="Semijoias"?x.cat==="Vestidos":x.cat==="Semijoias"));
 const ini=[...p.id].reduce((s,c)=>s+c.charCodeAt(0),0)%Math.max(1,lista.length);
 const look=blocos.querySelector(".plook");look.replaceChildren();
 [0,1,2].map(j=>lista[(ini+j)%lista.length]).filter(Boolean).forEach(({x,k})=>{
  const b=el("button");b.type="button";const im=el("img");im.alt="";im.loading="lazy";im.src=foto(x.foto).replace("w=900&h=1200","w=300&h=400");
  b.append(im,el("span",null,x.nome),el("b",null,reais(x.preco)));b.onclick=()=>abrir(k);look.append(b)});
 avaliacoes(p)}

// Avaliações: só quem comprou a peça (pagamento aprovado) pode avaliar. Ficam no Supabase, tabela avaliacoes.
let pedidoAtual=0;
async function avaliacoes(p){
 const pv=blocos.querySelector(".pav"),res=pv.querySelector(".resumo"),ul=pv.querySelector("ul"),fm=pv.querySelector(".pavform");
 const n=++pedidoAtual;res.textContent="";ul.replaceChildren();fm.replaceChildren();nota.textContent="";
 const db=banco();
 if(!db){res.textContent="Carregando avaliações...";setTimeout(()=>n===pedidoAtual&&avaliacoes(p),800);return}
 const {data,error}=await db.from("avaliacoes").select("nota,texto,nome,tamanho,criado_em").eq("peca",p.id).order("criado_em",{ascending:false}).limit(20);
 if(n!==pedidoAtual)return;
 if(error){res.textContent="As avaliações ainda não estão disponíveis.";return}
 if(data.length){const m=data.reduce((s,a)=>s+a.nota,0)/data.length,mt=m.toLocaleString("pt-BR",{maximumFractionDigits:1,minimumFractionDigits:1});
  res.append(el("span","media",mt),el("span","estrelas","★★★★★".slice(0,Math.round(m))+"☆☆☆☆☆".slice(Math.round(m))),el("span",null,`${data.length} ${data.length>1?"avaliações":"avaliação"}`));
  nota.replaceChildren(el("span","estrelas","★★★★★".slice(0,Math.round(m))+"☆☆☆☆☆".slice(Math.round(m))),el("span",null,`${mt} (${data.length})`));nota.setAttribute("aria-label",`Nota ${mt} de 5, ${data.length} avaliações. Ver avaliações`);
  data.forEach(a=>{const li=el("li");li.append(el("span","estrelas","★".repeat(a.nota)+"☆".repeat(5-a.nota)),el("p",null,a.texto));
   li.lastChild.style.margin="4px 0 0";li.append(el("p","quem",`${a.nome}${a.tamanho?" · comprou "+a.tamanho:""} · ${new Date(a.criado_em).toLocaleDateString("pt-BR")}`));ul.append(li)})}
 else{res.textContent="Esta peça ainda não tem avaliações.";nota.textContent="Seja a primeira a avaliar";nota.removeAttribute("aria-label")}
 formulario(p,fm,data.length)}

function formulario(p,fm,tem){
 const u=quem();
 if(!u){const t=el("p","msg","Comprou esta peça? ");const b=el("button","link","Entre na sua conta para avaliar");b.type="button";b.style.cssText="background:none;border:0;padding:0;color:inherit;text-decoration:underline;letter-spacing:0;font-size:inherit";
  b.onclick=()=>{dlg.close();$("bconta").click()};t.append(b);fm.append(t);return}
 const abre=el("button","sec",tem?"Avaliar esta peça":"Escrever a primeira avaliação");abre.type="button";fm.append(abre);
 abre.onclick=()=>{abre.remove();let nt=0;
  const f=el("form");f.innerHTML=`<div class="nota" role="group" aria-label="Sua nota">${[1,2,3,4,5].map(i=>`<button type="button" aria-label="${i} de 5">★</button>`).join("")}</div>
  <input name="nome" maxlength="40" required aria-label="Seu nome como vai aparecer"><textarea name="texto" maxlength="600" required aria-label="Como ficou a peça em você?" placeholder="Como ficou a peça em você? Caimento, tecido, tamanho..."></textarea>
  <button type="submit">Enviar avaliação</button><p class="msg" role="status"></p>`;
  f.nome.value=(u.user_metadata?.nome||"").split(" ")[0];f.nome.placeholder="Seu nome";
  const bs=[...f.querySelectorAll(".nota button")];bs.forEach((b,i)=>b.onclick=()=>{nt=i+1;bs.forEach((x,j)=>x.classList.toggle("on",j<nt))});
  f.onsubmit=async e=>{e.preventDefault();const msg=f.querySelector(".msg");
   if(!nt){msg.textContent="Escolha uma nota de 1 a 5.";return}
   const tam=$("ptamtxt").textContent;
   const {error}=await banco().from("avaliacoes").insert({peca:p.id,nota:nt,nome:f.nome.value.trim(),texto:f.texto.value.trim(),tamanho:p.tam.includes(tam)&&tam!=="Único"?tam:null});
   if(error){msg.textContent=error.code==="23505"?"Você já avaliou esta peça.":error.code==="42501"?"Só quem comprou esta peça, com pagamento aprovado, pode avaliar.":"Não foi possível enviar agora. Tente de novo.";return}
   msg.textContent="Obrigada pela avaliação!";avaliacoes(p)};
  fm.append(f);f.querySelector(".nota button").focus()}}

new MutationObserver(preencher).observe($("pnome"),{childList:true,characterData:true,subtree:true});
})();
