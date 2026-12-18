// Rodapé de confiança (melhoria 7): ajuda, políticas, pagamento seguro, endereço e contatos da loja.
// Os textos de política são modelos do projeto de teste: a loja revisa antes de vender de verdade.
(()=>{
const CNPJ=""; // preencher com o CNPJ da loja, ex.: "00.000.000/0001-00"
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const MODELO="Texto-modelo do projeto de teste. A versão final é definida pela VLT Store.";
const TXT={
 trocas:["Trocas e devoluções",`<p><b>Arrependimento:</b> compras feitas pelo site podem ser devolvidas em até 7 dias corridos após o recebimento, com reembolso integral, como prevê o art. 49 do Código de Defesa do Consumidor.</p>
<p><b>Troca de tamanho ou modelo:</b> a peça deve estar sem uso e com a etiqueta. Fale com uma consultora pelo WhatsApp ou leve a peça à loja, na Estrada do Arraial, 2273, Tamarineira.</p>
<p><b>Peça com defeito:</b> fale com a loja. Seguimos os prazos do Código de Defesa do Consumidor.</p>`],
 entrega:["Prazos e entrega",`<p>Enviamos para todo o Brasil por Correios e transportadoras. Informe o CEP na sacola para ver as opções, com preço e prazo de cada uma.</p>
<ul><li><b>Frete grátis</b> na opção mais barata para pedidos a partir de R$ 399 em peças.</li>
<li><b>Retirada na loja, grátis:</b> o pedido fica pronto em até 2 horas depois do pagamento aprovado, dentro do horário da loja (segunda a sexta, 9h às 19h; sábado, 9h às 17h).</li>
<li>Acompanhe tudo em <b>Meus pedidos</b>. O código de rastreio aparece quando o pedido é enviado.</li></ul>`],
 tamanhos:["Guia de tamanhos",`<p>Medidas do corpo, em centímetros.</p><table><thead><tr><th>Tamanho</th><th>Busto</th><th>Cintura</th><th>Quadril</th></tr></thead>
<tbody><tr><td>P</td><td>84–88</td><td>66–70</td><td>92–96</td></tr><tr><td>M</td><td>88–94</td><td>70–76</td><td>96–102</td></tr><tr><td>G</td><td>94–100</td><td>76–82</td><td>102–108</td></tr></tbody></table>
<p>Em cada peça, o botão <b>Tamanho ideal</b> sugere o tamanho pela sua altura, peso e caimento preferido.</p>`],
 faq:["Perguntas frequentes",`<p><b>Quais as formas de pagamento?</b><br>Pix, com 5% de desconto nas peças, ou cartão e outros meios pelo Mercado Pago.</p>
<p><b>O pagamento é seguro?</b><br>Sim. Os dados do cartão são digitados no Mercado Pago; o site da VLT não recebe nem guarda esses dados.</p>
<p><b>Posso ver a peça na loja antes?</b><br>Pode. Na página da peça, toque em “Tem na loja?” para confirmar pelo WhatsApp.</p>
<p><b>Como acompanho meu pedido?</b><br>Em Meus pedidos, no topo do site, com o pagamento, a entrega e o rastreio.</p>`],
 sobre:["Sobre a VLT",`<p>A VLT Store é uma loja multimarcas de moda feminina na Tamarineira, em Recife. Vestidos de festa e casuais, peças do dia a dia e semijoias, com atendimento de consultoras na loja e pelo WhatsApp.</p>`],
 trabalhe:["Trabalhe conosco",`<p>Quer fazer parte da equipe? Mande uma mensagem pelo Instagram <a href="https://www.instagram.com/vltstoreoficial/" target="_blank" rel="noopener">@vltstoreoficial</a> ou fale com a gerente Rebeca pelo <a href="https://wa.me/5581994076721" target="_blank" rel="noopener">WhatsApp</a>.</p>`],
 privacidade:["Política de privacidade (LGPD)",`<p><b>O que coletamos:</b> nome, e-mail, celular e endereço de entrega, para criar sua conta, entregar os pedidos e avisar você sobre eles.</p>
<p><b>Pagamentos:</b> são feitos no Mercado Pago. O site não recebe os dados do seu cartão.</p>
<p><b>Compartilhamento:</b> só com quem precisa para concluir a compra (pagamento e transporte). Não vendemos seus dados.</p>
<p><b>Seus direitos:</b> você pode pedir acesso, correção ou exclusão dos seus dados pelo WhatsApp da loja, como prevê a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>`]};

// Janela de informações
const dlg=el("dialog");dlg.id="info";dlg.setAttribute("aria-labelledby","infot");
dlg.innerHTML='<button type="button" class="ifechar" aria-label="Fechar">×</button><h2 id="infot"></h2><div class="itx"></div><p class="modelo"></p>';
document.body.append(dlg);
dlg.querySelector(".ifechar").onclick=()=>dlg.close();
dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
function info(k){const [t,h]=TXT[k];dlg.querySelector("#infot").textContent=t;dlg.querySelector(".itx").innerHTML=h;
 dlg.querySelector(".modelo").textContent=["tamanhos","sobre"].includes(k)?"":MODELO;dlg.showModal()}
window.vltInfo=info;

const lk=(k,t)=>{const b=el("button","lk",t);b.type="button";b.onclick=()=>info(k);return b};
const a=(href,t,fora)=>{const x=el("a",null,t);x.href=href;if(fora){x.target="_blank";x.rel="noopener"}return x};
const col=(titulo,itens)=>{const d=el("div");d.append(el("h4",null,titulo));const ul=el("ul");itens.forEach(i=>{const li=el("li");li.append(i);ul.append(li)});d.append(ul);return d};

const f=document.querySelector("body>footer");
if(f){f.className="rod";f.setAttribute("aria-label","Rodapé");f.replaceChildren();
 const cols=el("div","cols");
 cols.append(col("Ajuda",[lk("trocas","Trocas e devoluções"),lk("entrega","Prazos e entrega"),lk("tamanhos","Guia de tamanhos"),lk("faq","Perguntas frequentes"),a("#meus-pedidos","Meus pedidos")]));
 cols.append(col("A VLT",[lk("sobre","Sobre a loja"),a("#loja","Nossa loja · Tamarineira"),lk("trabalhe","Trabalhe conosco"),lk("privacidade","Política de privacidade (LGPD)")]));
 const pg=el("div");pg.append(el("h4",null,"Pagamento"));const bd=el("div","bands");["PIX","VISA","MASTER","ELO","AMEX","HIPER"].forEach(b=>bd.append(el("span",null,b)));
 pg.append(bd,el("p",null,"Pix com 5% OFF nas peças, ou cartão pelo Mercado Pago."));
 const sg=el("p","seg");sg.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';sg.append("Pagamento seguro pelo Mercado Pago");pg.append(sg);
 pg.querySelectorAll("p").forEach(p=>p.style.margin=p.classList.contains("seg")?"10px 0 0":"0");
 cols.append(pg);
 const ct=[a("https://www.google.com/maps/search/?api=1&query=VLT+Store+Estrada+do+Arraial+2273+Recife","Veja a VLT no Google Maps",true),
  el("span",null,"Estr. do Arraial, 2273 · Tamarineira, Recife - PE"),a("tel:+558133141724","(81) 3314-1724"),a("https://www.instagram.com/vltstoreoficial/","@vltstoreoficial",true)];
 if(CNPJ)ct.push(el("span",null,"CNPJ "+CNPJ));
 cols.append(col("A loja",ct));
 f.append(cols,el("div","base",`© ${new Date().getFullYear()} VLT Store · Moda feminina multimarcas · Recife · Site em modo de teste`))}
})();
