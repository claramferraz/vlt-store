// Pagamento com Pix no próprio site: mostra o QR Code e o código "copia e cola" gerados pelo Mercado Pago
// e acompanha o pedido até o pagamento ser aprovado. Usa $, reais, sb, sacola e atualizar do index.html.
(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const dlg=el("dialog");dlg.id="pixdlg";dlg.setAttribute("aria-labelledby","pixt");
dlg.innerHTML=`<button type="button" class="pxf" aria-label="Fechar">×</button>
<h2 id="pixt">Pague com Pix</h2>
<p class="pxv"></p>
<img class="pxqr" alt="QR Code do Pix">
<label class="pxl" for="pxcod">Pix copia e cola</label>
<textarea id="pxcod" readonly rows="3"></textarea>
<button type="button" class="pxc">Copiar código Pix</button>
<ol class="pxp"><li>Abra o app do seu banco e escolha Pix.</li><li>Escaneie o QR Code ou cole o código.</li><li>Confirme o pagamento. A aprovação aparece aqui em instantes.</li></ol>
<p class="pxs" role="status" aria-live="polite"></p>
<p class="pxt">Modo de teste: este código é do ambiente de teste do Mercado Pago. Não pague com dinheiro de verdade.</p>
<div class="pxb"><a class="btn" href="#meus-pedidos">Ver meus pedidos</a> <button type="button" class="sec pxfe">Fechar</button></div>`;
document.body.append(dlg);
const css=el("style");css.textContent=`#pixdlg{width:min(460px,94vw);border:0;padding:34px 30px 26px;text-align:center;max-height:92vh;overflow:auto}
#pixdlg::backdrop{background:rgba(27,24,21,.55)}
#pixdlg h2{margin:0 0 6px}
#pixdlg .pxf{position:absolute;top:8px;right:8px;width:40px;height:40px;padding:0;background:none;color:var(--ink);border:0;font-size:26px}
#pixdlg .pxv{font-size:22px;margin:0 0 14px}
#pixdlg .pxqr{width:220px;height:220px;display:block;margin:0 auto 14px;border:1px solid var(--areia);padding:8px;background:#fff}
#pixdlg .pxqr[hidden]{display:none}
#pixdlg .pxl{display:block;text-align:left;font-size:13px;color:var(--mudo);margin-bottom:4px}
#pixdlg textarea{width:100%;font:13px/1.4 monospace;padding:8px;border:1px solid var(--areia);resize:none;word-break:break-all}
#pixdlg .pxc{width:100%;margin:8px 0 14px}
#pixdlg .pxp{text-align:left;font-size:14px;padding-left:20px;margin:0 0 12px;color:#3b352f}
#pixdlg .pxs{font-weight:600;margin:0 0 10px}
#pixdlg .pxs.ok{color:#2f6b45}
#pixdlg .pxt{font-size:12px;color:#7a4b10;background:#f6e3c8;padding:8px 10px;margin:0 0 14px}
#pixdlg .pxb{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}`;
document.head.append(css);
let vigia=null;
const fechar=()=>{dlg.close()};
dlg.querySelector(".pxf").onclick=fechar;dlg.querySelector(".pxfe").onclick=fechar;
dlg.querySelector(".pxb a").onclick=()=>dlg.close();
dlg.addEventListener("close",()=>{clearInterval(vigia)});
dlg.querySelector(".pxc").onclick=async()=>{const t=$("pxcod"),b=dlg.querySelector(".pxc");
 try{await navigator.clipboard.writeText(t.value)}catch(e){t.select();document.execCommand("copy")}
 b.textContent="Código copiado";setTimeout(()=>b.textContent="Copiar código Pix",2500)};

window.vltPix=function(px){
 // o pedido já foi criado: esvazia a sacola
 sacola=[];try{localStorage.removeItem("vlt-sacola2")}catch(e){}atualizar();$("sacola").classList.remove("aberta");
 dlg.querySelector(".pxv").textContent="Total: "+reais(px.valor);
 const img=dlg.querySelector(".pxqr");img.hidden=!px.qr;if(px.qr)img.src="data:image/png;base64,"+px.qr;
 $("pxcod").value=px.codigo;
 const st=dlg.querySelector(".pxs");st.className="pxs";st.textContent="Aguardando o pagamento...";
 dlg.showModal();
 clearInterval(vigia);
 vigia=setInterval(async()=>{if(!sb)return;
  const {data}=await sb.from("pedidos").select("status").eq("id",px.pedido).maybeSingle();
  if(data&&data.status==="pago"){clearInterval(vigia);st.className="pxs ok";st.textContent="Pagamento aprovado! Acompanhe a entrega em Meus pedidos."}
 },5000)};
})();
