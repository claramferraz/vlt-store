// Cadastro com endereço e a aba "Meus dados", onde a cliente confere e corrige nome, celular, endereço, e-mail e senha.
// Os dados ficam na própria conta (Supabase Auth, user_metadata) e preenchem a sacola na hora da compra.
// Usa $, sb, usuario, modo, avisar e tela do index.html.
(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const obr=()=>{const s=el("span","obr"," *");s.setAttribute("aria-hidden","true");return s};
const CAMPOS=[["cep","CEP",1,"postal-code","numeric"],["rua","Rua",1,"address-line1"],["numero","Número",1,""],["complemento","Complemento",0,"address-line2"],["bairro","Bairro",1,""],["cidade","Cidade",1,"address-level2"],["uf","UF",1,"address-level1"]];
const so=t=>String(t||"").replace(/\D/g,"");
const fmtTel=d=>{d=so(d).slice(0,11);return d.length>6?`(${d.slice(0,2)}) ${d.slice(2,d.length-4)}-${d.slice(-4)}`:d.length>2?`(${d.slice(0,2)}) ${d.slice(2)}`:d};
const fmtCep=d=>{d=so(d).slice(0,8);return d.length>5?d.slice(0,5)+"-"+d.slice(5):d};
const css=el("style");css.textContent=`
#cform .ccep{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}#cform .ccep label{margin:0}
#cform .csub{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--mudo);margin:10px 0 2px}
#md{padding:48px 0;min-height:70vh}#md h2{text-align:left;margin:12px 0}
.abas{display:flex;gap:8px;margin:8px 0 18px;flex-wrap:wrap}.abas a{padding:10px 18px;border:1px solid var(--ink);color:var(--ink);text-decoration:none;font-size:14px}.abas a[aria-current=page]{background:var(--ink);color:#fff}
#md form{background:#fff;border:1px solid var(--areia);padding:24px;max-width:720px;margin-bottom:20px}
#md fieldset{border:0;padding:0;margin:0}
#md legend{font:600 13px Figtree,sans-serif;letter-spacing:.14em;text-transform:uppercase;margin-bottom:12px;padding:0}
#md .g2{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}
#md label{display:block;margin-bottom:14px;font-size:14px}#md input{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid var(--areia);background:#fff;font-size:15px;margin-top:6px}#md input:focus{border-color:var(--ink);outline:none}
#md .msgd{font-size:14px;margin:10px 0 0;min-height:20px}#md .msgd.ok{color:#2f6b45}#md .msgd.erro{color:#9a3a2e}
#md .dica,#cform .dica{font-size:13px;color:var(--mudo);margin:-4px 0 12px}
@media(max-width:600px){#md .g2,#cform .ccep{grid-template-columns:1fr}}`;
document.head.append(css);

// Preenche rua, bairro, cidade e UF pelo CEP (ViaCEP), sem apagar o que a cliente já digitou
async function buscaCep(cepEl,campos){const c=so(cepEl.value);if(c.length!==8)return;
 try{const r=await fetch(`https://viacep.com.br/ws/${c}/json/`);const d=await r.json();if(d.erro)return;
  [["rua",d.logradouro],["bairro",d.bairro],["cidade",d.localidade],["uf",d.uf]].forEach(([k,v])=>{const i=campos[k];if(i&&!i.value&&v){i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}))}})}catch(e){}}
function mascaras(cepEl,telEl,campos){
 if(cepEl){cepEl.maxLength=9;cepEl.addEventListener("input",()=>{cepEl.value=fmtCep(cepEl.value);if(so(cepEl.value).length===8)buscaCep(cepEl,campos)})}
 if(telEl)telEl.addEventListener("input",()=>{telEl.value=fmtTel(telEl.value)})}

// 1. Cadastro: celular e endereço
const aceite=$("caceite").closest("label");
const bloco=document.createDocumentFragment();
const lab=(id,txt,req,ac,mode,tipo)=>{const l=el("label");l.dataset.m="criar";l.append(txt);if(req)l.append(obr());const i=el("input");i.id=id;if(ac)i.autocomplete=ac;if(mode)i.inputMode=mode;if(tipo)i.type=tipo;if(req)i.setAttribute("aria-required","true");l.append(i);return l};
const sub=el("p","csub","Endereço de entrega");sub.dataset.m="criar";
const tel=lab("ctel","Celular com DDD do estado (WhatsApp)",1,"tel","tel","tel");
tel.querySelector("input").placeholder="(81) 99999-9999";tel.querySelector("input").setAttribute("aria-describedby","cteldica");
const telDica=el("p","dica","O DDD é o código de 2 números do seu estado, por exemplo 81 em Pernambuco.");telDica.id="cteldica";telDica.dataset.m="criar";
bloco.append(tel,telDica,sub);
const camposCad={};
CAMPOS.forEach(([k,t,req,ac,mode])=>{const l=lab("c"+k,t,req,ac,mode);camposCad[k]=l.querySelector("input");bloco.append(l)});
aceite.before(bloco);
camposCad.uf.maxLength=2;
mascaras(camposCad.cep,$("ctel"),camposCad);

const lerCad=()=>({telefone:so($("ctel").value),endereco:Object.fromEntries(CAMPOS.map(([k])=>[k,k==="cep"?so(camposCad[k].value):camposCad[k].value.trim()]))});
function faltando(d){const f=[];if(d.telefone.length<10||d.telefone.length>11)f.push("celular com DDD do estado");
 CAMPOS.forEach(([k,t,req])=>{if(req&&!d.endereco[k])f.push(["CEP","UF"].includes(t)?t:t.toLowerCase())});if(d.endereco.cep&&d.endereco.cep.length!==8)f.push("CEP com 8 números");return f}
let extra=null;
// Confere os campos novos antes do envio do index.html (fase de captura)
$("cform").addEventListener("submit",e=>{if(typeof modo==="undefined"||modo!=="criar")return;
 const d=lerCad(),f=faltando(d);
 if(f.length){e.preventDefault();e.stopImmediatePropagation();avisar("Preencha: "+f.join(", ")+".");return}
 d.endereco.uf=d.endereco.uf.toUpperCase();extra=d},true);
// Inclui celular e endereço nos dados da conta criada
const prender=setInterval(()=>{if(typeof sb==="undefined"||!sb)return;clearInterval(prender);
 const orig=sb.auth.signUp.bind(sb.auth);
 sb.auth.signUp=(args)=>{if(extra){args={...args,options:{...(args.options||{}),data:{...((args.options||{}).data||{}),...extra}}}}return orig(args)}},200);

// 2. Aba "Meus dados"
const sec=el("section");sec.id="md";sec.hidden=true;
sec.innerHTML=`<div class="w"><a href="#colecao">← Voltar à loja</a><h2>Minha conta</h2>
<p id="mdmsg" role="status"></p>
<form id="mdform" novalidate hidden>
 <fieldset><legend>Dados pessoais</legend>
  <label>Nome<span class="obr" aria-hidden="true"> *</span><input id="mdnome" autocomplete="name" required></label>
  <label>Celular com DDD do estado (WhatsApp)<span class="obr" aria-hidden="true"> *</span><input id="mdtel" type="tel" inputmode="tel" autocomplete="tel" placeholder="(81) 99999-9999" aria-describedby="mdteldica" required></label>
  <p class="dica" id="mdteldica">O DDD é o código de 2 números do seu estado, por exemplo 81 em Pernambuco.</p>
 </fieldset>
 <fieldset><legend>Endereço de entrega</legend><div class="g2" id="mdend"></div></fieldset>
 <button id="mdsalvar">Salvar alterações</button><p class="msgd" id="mdok" role="status"></p>
</form>
<form id="mdemail" novalidate hidden><fieldset><legend>E-mail</legend>
 <label>E-mail da conta<span class="obr" aria-hidden="true"> *</span><input id="mdmail" type="email" autocomplete="email" required></label>
 <p class="dica">Ao trocar, enviamos um link de confirmação para o novo e-mail. A troca só vale depois de confirmar.</p>
 <button>Trocar e-mail</button><p class="msgd" role="status"></p></fieldset></form>
<form id="mdsenha" novalidate hidden><fieldset><legend>Senha</legend>
 <div class="g2"><label>Nova senha (mínimo 8 caracteres)<span class="obr" aria-hidden="true"> *</span><input id="mds1" type="password" autocomplete="new-password" required></label>
 <label>Repita a nova senha<span class="obr" aria-hidden="true"> *</span><input id="mds2" type="password" autocomplete="new-password" required></label></div>
 <button>Trocar senha</button><p class="msgd" role="status"></p></fieldset></form>
<button type="button" class="sec" id="mdsair" hidden>Sair da conta</button>
</div>`;
document.querySelector("footer").before(sec);
const camposMd={};
CAMPOS.forEach(([k,t,req,ac,mode])=>{const l=el("label");l.append(t);if(req)l.append(obr());const i=el("input");i.id="md"+k;if(ac)i.autocomplete=ac;if(mode)i.inputMode=mode;if(req)i.required=true;l.append(i);camposMd[k]=i;$("mdend").append(l)});
camposMd.uf.maxLength=2;
mascaras(camposMd.cep,$("mdtel"),camposMd);

const msgEm=(f,t,ok)=>{const p=f.querySelector(".msgd");p.textContent=t;p.className="msgd "+(ok?"ok":"erro")};
const traduz=(e)=>window.vltErro?vltErro(e,"dados"):"Não foi possível salvar. Tente de novo.";
function preencher(){const u=usuario,m=u.user_metadata||{},e=m.endereco||{};
 $("mdnome").value=m.nome||"";$("mdtel").value=fmtTel(m.telefone||"");$("mdmail").value=u.email||"";
 CAMPOS.forEach(([k])=>camposMd[k].value=k==="cep"?fmtCep(e[k]):e[k]||"")}
async function carregar(){
 if(typeof sb==="undefined"||!sb){$("mdmsg").textContent="Carregando...";return setTimeout(carregar,400)}
 const s=(await sb.auth.getSession()).data.session;const logado=!!s;
 ["mdform","mdemail","mdsenha","mdsair"].forEach(i=>$(i).hidden=!logado);
 if(!logado){$("mdmsg").textContent="Entre na sua conta para ver e corrigir seus dados.";if(!$("mdentrar")){const b=el("button",null,"Entrar");b.id="mdentrar";b.onclick=()=>$("bconta").click();$("mdmsg").after(b)}return}
 $("mdentrar")?.remove();$("mdmsg").textContent="Confira seus dados. Eles preenchem a sacola na hora da compra.";
 const {data}=await sb.auth.getUser();if(data?.user)usuario=data.user;preencher()}

$("mdform").onsubmit=async e=>{e.preventDefault();const f=$("mdform");
 const d={nome:$("mdnome").value.trim(),telefone:so($("mdtel").value),endereco:Object.fromEntries(CAMPOS.map(([k])=>[k,k==="cep"?so(camposMd[k].value):camposMd[k].value.trim()]))};
 d.endereco.uf=d.endereco.uf.toUpperCase();
 const falta=[];if(!d.nome)falta.push("nome");const fl=faltando(d);falta.push(...fl);
 if(falta.length){msgEm(f,"Preencha: "+falta.join(", ")+".",false);return}
 const b=$("mdsalvar");b.disabled=true;msgEm(f,"Salvando...",true);
 const {data,error}=await sb.auth.updateUser({data:d});b.disabled=false;
 if(error){msgEm(f,traduz(error),false);return}
 usuario=data.user;msgEm(f,"Dados salvos.",true);
 if($("bconta"))$("bconta").textContent="Minha conta";preencherSacola(true)};

$("mdemail").onsubmit=async e=>{e.preventDefault();const f=$("mdemail"),v=$("mdmail").value.trim();
 if(!$("mdmail").checkValidity()||!v){msgEm(f,"Digite um e-mail válido, por exemplo nome@exemplo.com.",false);return}
 if(v===usuario.email){msgEm(f,"Este já é o e-mail da sua conta.",false);return}
 msgEm(f,"Enviando...",true);
 const {error}=await sb.auth.updateUser({email:v},{emailRedirectTo:location.origin+"/#meus-dados"});
 msgEm(f,error?traduz(error):"Enviamos um link de confirmação para "+v+". A troca vale depois que você confirmar.",!error)};

$("mdsenha").onsubmit=async e=>{e.preventDefault();const f=$("mdsenha"),s1=$("mds1").value,s2=$("mds2").value;
 if(s1.length<8){msgEm(f,"A senha precisa ter pelo menos 8 caracteres.",false);return}
 if(s1!==s2){msgEm(f,"As senhas não são iguais.",false);return}
 msgEm(f,"Salvando...",true);const {error}=await sb.auth.updateUser({password:s1});
 $("mds1").value=$("mds2").value="";msgEm(f,error?traduz(error):"Senha alterada.",!error)};

// rotas: #meus-dados mostra a aba; as abas também aparecem em Meus pedidos
const loja=[".hero","#colecao","#loja","#contato","#mp"];
function rota(){const ver=location.hash==="#meus-dados";sec.hidden=!ver;
 if(ver){loja.forEach(q=>{const x=document.querySelector(q);if(x)x.hidden=true});$("sacola").classList.remove("aberta");scrollTo(0,0);carregar()}}
addEventListener("hashchange",rota);rota();
// O ícone de conta do topo leva para "Minha conta" quando a cliente já entrou; senão abre a janela de entrar
const ic=$("iconta");if(ic)ic.onclick=()=>{if(typeof usuario!=="undefined"&&usuario)location.hash="#meus-dados";else $("bconta").click()};
$("mdsair").onclick=async()=>{await sb.auth.signOut();if(typeof sessao==="function")sessao(null);location.hash="#colecao"};

// atalho "Meus dados" na janela da conta
const ir=el("a","btn sec","Minha conta");ir.href="#meus-dados";ir.id="bmd";ir.style.cssText="width:100%;text-align:center;margin-top:10px;box-sizing:border-box";ir.hidden=true;
ir.onclick=()=>$("conta").close();$("csair").before(ir);
new MutationObserver(()=>ir.hidden=$("csair").hidden).observe($("csair"),{attributes:true,attributeFilter:["hidden"]});

// 3. Sacola: preenche com os dados da conta (só campos vazios, a não ser que a cliente acabou de salvar)
function preencherSacola(forcar){if(typeof usuario==="undefined"||!usuario)return;const m=usuario.user_metadata||{},e=m.endereco||{};
 const put=(id,v)=>{const i=$(id);if(i&&v&&(forcar||!i.value)){i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}))}};
 put("nome",m.nome);put("telefone",fmtTel(m.telefone||""));put("rua",e.rua);put("numero",e.numero);put("complemento",e.complemento);put("bairro",e.bairro);put("cidade",e.cidade);put("uf",e.uf);
 if(e.cep&&$("cep")&&(forcar||!$("cep").value)){$("cep").value=fmtCep(e.cep);if(typeof limparFrete==="function")limparFrete()}}
let ultimo=null;setInterval(()=>{const id=typeof usuario!=="undefined"&&usuario?usuario.id:null;if(id&&id!==ultimo){ultimo=id;preencherSacola(false)}},1000);
new MutationObserver(()=>{if($("sacola").classList.contains("aberta"))preencherSacola(false)}).observe($("sacola"),{attributes:true,attributeFilter:["class"]});
// CEP da sacola também busca o endereço
const camposSac={rua:$("rua"),bairro:$("bairro"),cidade:$("cidade"),uf:$("uf")};
$("cep")?.addEventListener("input",()=>{if(so($("cep").value).length===8)buscaCep($("cep"),camposSac)});
})();
