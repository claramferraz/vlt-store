// Vitrine com abas: Tudo, Vestidos (Festa/Casual), Partes de cima, Partes de baixo e Semijoias.
// Substitui a função mostrar() do index.html. Usa produtos, reais e $ do index.html.
(()=>{
const css=document.createElement("style");
css.textContent=`#filtros .sub{flex-basis:100%;display:flex;justify-content:center;gap:8px;margin-top:4px}
#filtros .sub button{font-size:13px;padding:8px 14px}
.card .foto{background:var(--areia)}.card .foto img{transition:transform .4s}.card:hover .foto img{transform:scale(1.03)}
.card .tipo{font-size:12px;letter-spacing:1px;color:var(--ouro);text-transform:uppercase;margin-top:10px}.card .tipo+h3{margin-top:2px}`;
document.head.appendChild(css);
const ABAS=["Tudo","Vestidos","Partes de cima","Partes de baixo","Semijoias"];
const SUBS=["Todos","Festa","Casual"];
const foto=id=>id.includes("/")?id:`https://images.unsplash.com/photo-${id}?w=600&h=800&fit=crop&q=70&auto=format`;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const tipo=p=>p.cat==="Vestidos"?`Vestido ${p.sub==="Festa"?"de festa":"casual"}`:p.cat;
let aba="Tudo",sub="Todos";
const botao=(valor,rotulo,ativo)=>`<button data-c="${esc(valor)}" aria-pressed="${ativo}">${esc(rotulo)}</button>`;

window.mostrar=function(escolha){
  if(escolha){const [a,s]=String(escolha).split(":");if(ABAS.includes(a)){aba=a;sub=a==="Vestidos"&&SUBS.includes(s)?s:"Todos"}}
  let h=ABAS.map(a=>botao(a,a,a===aba)).join("");
  if(aba==="Vestidos")h+=`<div class="sub">${SUBS.map(s=>botao("Vestidos:"+s,s==="Todos"?"Todos os vestidos":s,s===sub)).join("")}</div>`;
  $("filtros").innerHTML=h;
  const ver=p=>aba==="Tudo"||(p.cat===aba&&(aba!=="Vestidos"||sub==="Todos"||p.sub===sub));
  const cards=produtos.map((p,i)=>!ver(p)?"":`<article class="card">
    <div class="foto">${p.foto?`<img src="${foto(esc(p.foto))}" alt="${esc(p.nome)}" loading="lazy">`:""}</div>
    <p class="tipo">${esc(tipo(p))}</p><h3>${esc(p.nome)}</h3><p>${reais(p.preco)} (preço de teste)</p>
    <select id="t${i}" aria-label="Tamanho">${p.tam.map(t=>`<option>${esc(t)}</option>`).join("")}</select>
    <button data-add="${i}">Adicionar à sacola</button></article>`).join("");
  $("grade").innerHTML=cards||"<p>Nenhuma peça nesta categoria por enquanto.</p>";
};
})();
