// Busca por características da peça: "vestido vermelho", "vestido longo", "saia midi", "brinco dourado"...
// Cada palavra pode aparecer em qualquer ordem e em qualquer parte da peça (nome, categoria, cor, comprimento,
// caimento, ocasião, tecido). Aceita masculino/feminino, plural, sem acento e palavras parecidas.
(()=>{
const norm=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const raiz=w=>{w=w.replace(/[^a-z0-9]/g,"");if(w.length>3&&w.endsWith("s"))w=w.slice(0,-1);if(w.length>3&&/[aoe]$/.test(w))w=w.slice(0,-1);return w};
const PARADAS=new Set(["de","da","do","das","dos","com","sem","para","pra","e","em","um","uma","o","a","os","as","no","na","bem","tipo","cor"]);
// palavra buscada -> outras palavras que valem como ela
const SIN={
 vermelh:["bord","vinh"],vinh:["bord"],bord:["vinh"],
 dourad:["our"],our:["dourad"],
 estampad:["floral","flor","poa"],estampa:["floral","flor","poa"],flor:["floral"],florid:["floral"],bolinha:["poa"],poa:["bolinha"],
 compri:["long"],comprid:["long"],maxi:["long"],curt:["short","curt"],
 festa:["festa"],casament:["festa"],madrinh:["festa"],formatur:["festa"],noite:["festa"],gala:["festa"],convidad:["festa"],
 dia:["casual"],diaadia:["casual"],praia:["casual"],verao:["casual","verao"],trabalh:["casual","linh","camisa"],
 blusa:["blusa","camisa","cima"],top:["cima"],camiseta:["camisa","blusa"],
 joia:["semijoia"],semijoia:["semijoia"],acessori:["semijoia"],brinc:["brinc","argola"],argola:["argola"],
 cord:["colar"],corrent:["colar","elo"],
 escur:["pret","bord","marrom","oliv"],clar:["clar","branc","amarel"],
 fendinha:["fenda"],decote:["ombro"],ombr:["ombro"]};
const S={};for(const k in SIN)S[raiz(k)]=SIN[k].map(raiz);
function termos(p){const n=norm(p.nome),t=[p.nome,p.cat,p.sub||""];
 if(p.cat==="Vestidos")t.push(p.sub==="Festa"?"festa noite":"casual dia");
 if(p.cat==="Partes de cima")t.push("blusa cima");if(p.cat==="Partes de baixo")t.push("baixo");
 if(p.cat==="Semijoias")t.push("semijoia joia acessorio dourado ouro banho");
 else{
  t.push(/longo|longa|pantalona|calça|calca/.test(n)?"longo comprido":/midi/.test(n)?"midi":/curta|short/.test(n)?"curto":"");
  t.push(p.sub==="Festa"?"justo forrado crepe":/pantalona|amarra/.test(n)||p.sub==="Casual"?"solto":"regular");
  t.push(/linho/.test(n)?"linho":/jeans/.test(n)?"algodao jeans":/tule/.test(n)?"tule":/bordado/.test(n)?"bordado":p.sub==="Festa"?"crepe":/camisa/.test(n)?"viscose":"viscose")}
 return new Set(norm(t.join(" ")).split(/[^a-z0-9]+/).map(raiz).filter(Boolean))}
const cache=new Map();
const de=p=>{if(!cache.has(p))cache.set(p,termos(p));return cache.get(p)};
window.vltBusca=function(card,q){
 const ps=norm(q).split(/[^a-z0-9]+/).filter(w=>w&&!PARADAS.has(w)).map(raiz).filter(Boolean);
 if(!ps.length)return true;
 const b=card.querySelector("[data-add]"),p=b&&typeof produtos!=="undefined"?produtos[+b.dataset.add]:null;
 if(!p)return norm(card.textContent).includes(norm(q).trim());
 const ts=[...de(p)];
 // a palavra digitada vale pelo começo (enquanto digita); as parecidas valem só inteiras
 return ps.every(w=>ts.some(t=>t.startsWith(w))||(S[w]||[]).some(a=>ts.includes(a)))};
const qb=document.getElementById("qbusca");
if(qb){qb.dispatchEvent(new Event("input"))}
})();
