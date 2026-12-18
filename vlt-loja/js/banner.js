// Banner rotativo e categorias em círculos. Os cliques em [data-v] são tratados por visual.js.
(()=>{
const img=(id,w,h)=>`https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&crop=faces,top&q=72&auto=format`;
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
// Banner rotativo
const SL=[
 {a:"1595777457583-95e059d581b8",b:"1623580674393-edf6eb7090f8",tag:"Multimarcas · Recife",t:"Coleção festa",p:"Vestidos longos para casamentos, formaturas e noites especiais.",v:"Vestidos:Festa",l:"Ver vestidos de festa"},
 {a:"1609695813802-3c443be34359",b:"1613966570650-add3cf83aa83",tag:"Para o dia a dia",t:"Leveza casual",p:"Vestidos fluidos e estampas para o calor de Recife.",v:"Vestidos:Casual",l:"Ver vestidos casuais"},
 {a:"1611235116156-0cbda6649efb",b:"1783541507490-edb026e2a961",tag:"Para completar o look",t:"Peças & semijoias",p:"Blusas, saias, calças e semijoias douradas.",v:"Tudo",l:"Ver todas as peças"}];
const hero=document.querySelector(".hero");
hero.setAttribute("aria-roledescription","carrossel");hero.setAttribute("aria-label","Destaques");
hero.insertAdjacentHTML("beforeend",`<div class="slides" aria-live="off">${SL.map((s,i)=>`<div class="slide" role="group" aria-roledescription="slide" aria-label="${i+1} de ${SL.length}">
 <div class="lado um"><img src="${img(s.a,1100,1200)}" alt="" ${i?'loading="lazy"':""}><div class="txt"><span class="tag">${s.tag}</span><${i?"h2":"h1"} class="t">${s.t}</${i?"h2":"h1"}><p>${s.p}</p><a class="btn" href="#colecao" data-v="${s.v}">${s.l}</a></div></div>
 <div class="lado dois"><img src="${img(s.b,1000,1200)}" alt="" ${i?'loading="lazy"':""}><p class="selo">VLT store<br>na loja & no site</p></div></div>`).join("")}</div>
<button type="button" class="seta-c ant" aria-label="Destaque anterior">${svg("M15 5l-7 7 7 7")}</button>
<button type="button" class="seta-c prox" aria-label="Próximo destaque">${svg("M9 5l7 7-7 7")}</button>
<div class="pontos">${SL.map((_,i)=>`<button type="button" aria-label="Destaque ${i+1}"></button>`).join("")}</div>`);
const trilho=hero.querySelector(".slides"),pontos=[...hero.querySelectorAll(".pontos button")],slides=[...hero.querySelectorAll(".slide")];
let atual=0,pausa=false;
const ir=n=>{atual=(n+SL.length)%SL.length;trilho.style.transform=`translateX(-${atual*100}%)`;
 pontos.forEach((b,i)=>b.setAttribute("aria-current",i===atual));slides.forEach((s,i)=>s.inert=i!==atual)};
hero.querySelector(".ant").onclick=()=>ir(atual-1);hero.querySelector(".prox").onclick=()=>ir(atual+1);
pontos.forEach((b,i)=>b.onclick=()=>ir(i));
hero.addEventListener("mouseenter",()=>pausa=true);hero.addEventListener("mouseleave",()=>pausa=false);
hero.addEventListener("focusin",()=>pausa=true);hero.addEventListener("focusout",()=>pausa=false);
if(!matchMedia("(prefers-reduced-motion: reduce)").matches)setInterval(()=>{if(!pausa&&!document.hidden&&!hero.hidden)ir(atual+1)},6500);
ir(0);

// Categorias em círculos
const CT=[["Tudo","Novidades","1617258856138-402b60da4e2a"],["Vestidos:Festa","Vestidos de festa","1568252542512-9fe8fe9c87bb"],["Vestidos:Casual","Vestidos casuais","1542295669297-4d352b042bca"],["Partes de cima","Partes de cima","1764337593519-c51a77b4fc3d"],["Partes de baixo","Partes de baixo","1789110520755-058df30bf9cb"],["Semijoias","Semijoias","1727990864588-757416bf8062"]];
$("colecao").querySelector(".w").insertAdjacentHTML("afterbegin",`<div class="cats" role="navigation" aria-label="Categorias em destaque">${CT.map(([v,t,f])=>`<a href="#colecao" data-v="${v}"><img src="${img(f,260,260)}" alt="" loading="lazy"><span>${t}</span></a>`).join("")}</div>`);

})();
