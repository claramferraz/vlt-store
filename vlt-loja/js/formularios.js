// Formulários em português: asterisco nos campos obrigatórios, mensagens de erro em português
// (no lugar das mensagens do navegador) e tradução dos erros da conta (Supabase).
(()=>{
const css=document.createElement("style");
css.textContent=`.obr{color:#9a3a2e;font-weight:600}.nobr{font-size:13px;color:var(--mudo);margin:0 0 10px}`;
document.head.append(css);
const estrela=()=>{const s=document.createElement("span");s.className="obr";s.setAttribute("aria-hidden","true");s.textContent=" *";return s};
function marcar(label,campo){if(!label||label.querySelector(".obr"))return;
 if(campo.type==="checkbox")label.append(estrela());
 else{const n=[...label.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(n)n.after(estrela());else label.prepend(estrela())}
 campo.setAttribute("aria-required","true")}
function nota(form){if(!form||form.querySelector(".nobr"))return;const p=document.createElement("p");p.className="nobr";p.append(estrela()," Campos obrigatórios");p.firstChild.removeAttribute("aria-hidden");form.prepend(p)}

// Sacola: todos os campos com required
const compra=$("compra");
compra.querySelectorAll("input[required],select[required]").forEach(c=>marcar(c.closest("label"),c));
nota(compra);
// Conta: todos os campos que aparecem em cada tela são obrigatórios
["cnome","cemail","csenha","csenha2","caceite"].forEach(id=>marcar($(id).closest("label"),$(id)));
nota($("cform"));

// Mensagens de validação em português
const msg=c=>{const v=c.validity;
 if(v.valueMissing)return c.type==="checkbox"?"Marque esta opção para continuar.":c.tagName==="SELECT"?"Escolha uma opção.":c.id==="frete"?"Calcule o frete e escolha uma opção de envio.":"Preencha este campo.";
 if(v.typeMismatch&&c.type==="email")return "Digite um e-mail válido, por exemplo nome@exemplo.com.";
 if(v.tooShort)return `Use pelo menos ${c.minLength} caracteres.`;
 if(v.tooLong)return `Use no máximo ${c.maxLength} caracteres.`;
 if(v.patternMismatch)return c.title||"Confira o formato deste campo.";
 if(v.rangeUnderflow||v.rangeOverflow)return "Valor fora do permitido.";
 return "Confira este campo."};
// antes de cada envio, limpa as mensagens antigas para o navegador validar de novo (campos preenchidos por código não disparam "input")
const limpar=f=>f&&[...f.elements].forEach(c=>{if(c.setCustomValidity&&c.id!=="telefone")c.setCustomValidity("")});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button");if(b&&b.form&&b.type==="submit")limpar(b.form)},true);
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.form)limpar(e.target.form)},true);
document.addEventListener("invalid",e=>{const c=e.target;if(c.id==="telefone"&&c.validity.customError)return;c.setCustomValidity("");if(!c.validity.valid)c.setCustomValidity(msg(c))},true);
document.addEventListener("input",e=>{const c=e.target;if(c.setCustomValidity&&c.id!=="telefone")c.setCustomValidity("")},true);
document.addEventListener("change",e=>{const c=e.target;if(c.setCustomValidity&&c.id!=="telefone")c.setCustomValidity("")},true);

// Celular: máscara (81) 99999-9999 e conferência do DDD
const tel=$("telefone");
if(tel){const conferir=()=>{const d=tel.value.replace(/\D/g,"").replace(/^55(?=\d{10,11}$)/,"");
  tel.setCustomValidity(!d?"Preencha este campo.":d.length<10||d.length>11?"Informe o celular com o DDD do seu estado, por exemplo (81) 99999-9999.":"")};
 tel.addEventListener("input",()=>{let d=tel.value.replace(/\D/g,"").slice(0,11);
  tel.value=d.length>6?`(${d.slice(0,2)}) ${d.slice(2,d.length-4)}-${d.slice(-4)}`:d.length>2?`(${d.slice(0,2)}) ${d.slice(2)}`:d;conferir()});conferir()}
// CEP: só números, 8 dígitos
const cep=$("cep");if(cep){cep.maxLength=9;cep.addEventListener("input",()=>{const d=cep.value.replace(/\D/g,"").slice(0,8);cep.value=d.length>5?d.slice(0,5)+"-"+d.slice(5):d})}

// Erros da conta (Supabase) em português
window.vltErro=function(err,modo){const m=String(err&&(err.code||"")+" "+(err&&err.message||"")).toLowerCase();
 if(/invalid login|invalid_credentials/.test(m))return "E-mail ou senha incorretos.";
 if(/email not confirmed|email_not_confirmed/.test(m))return "Confirme seu e-mail antes de entrar. O link de confirmação foi enviado para a sua caixa de entrada.";
 if(/already registered|user_already_exists|already been registered/.test(m))return "Este e-mail já tem cadastro. Entre com sua senha ou use “Esqueci a senha”.";
 if(/weak|at least|password should/.test(m))return "Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.";
 if(/same_password|different from the old/.test(m))return "A nova senha precisa ser diferente da atual.";
 if(/rate limit|too many|over_email_send_rate|429/.test(m))return "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.";
 if(/invalid email|email_address_invalid|unable to validate email/.test(m))return "Digite um e-mail válido, por exemplo nome@exemplo.com.";
 if(/network|failed to fetch/.test(m))return "Sem conexão. Confira sua internet e tente de novo.";
 if(/expired|otp/.test(m))return "Este link expirou ou já foi usado. Peça um novo.";
 return modo==="entrar"?"Não foi possível entrar. Confira e-mail e senha.":"Não foi possível concluir. Tente novamente mais tarde."};
})();
