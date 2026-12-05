"""Coloca o mesmo topo e rodapé em todas as páginas (entre os marcadores). Rodar depois de mudar menu/rodapé:
python build.py"""
import pathlib, re

ZAP = "https://wa.me/5551981467518?text=Ol%C3%A1!%20Quero%20um%20or%C3%A7amento."
MENU = [("index.html", "Início"), ("empresa.html", "A empresa"), ("equipamentos.html", "Equipamentos"),
        ("servicos.html", "Serviços"), ("obras.html", "Obras"), ("contato.html", "Contato")]

TOPO = """<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="wa" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z"/></symbol>
</svg>
<header class="topo">
  <div class="wrap">
    <a class="marca" href="index.html" aria-label="Sul Andaimes, página inicial"><img src="img/favicon.png" alt="" width="38" height="38"><span class="display">Sul Andaimes</span></a>
    <button class="abre-menu" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
    <nav id="menu" class="menu" aria-label="Páginas">{links}<a class="btn" href="{zap}" target="_blank" rel="noopener">Orçamento</a></nav>
  </div>
</header>"""

RODAPE = """<footer class="rodape">
  <div class="wrap colunas">
    <div>
      <a class="marca" href="index.html"><img src="img/favicon.png" alt="" width="38" height="38"><span class="display" style="color:#fff;font-size:1.6rem">Sul Andaimes</span></a>
      <p class="bordao display">Não construímos.<br><span style="color:var(--laranja)">Ajudamos a construir.</span></p>
      <p>Locação, venda e fabricação de balancins, mini gruas e gruas desde 2001.</p>
    </div>
    <div>
      <h3>Páginas</h3>
      <ul>{lista}<li><a href="politica-de-privacidade.html">Política de Privacidade</a></li></ul>
    </div>
    <div>
      <h3>Fale com a gente</h3>
      <ul>
        <li><a href="https://wa.me/5551981467518" target="_blank" rel="noopener">WhatsApp (51) 98146-7518</a></li>
        <li><a href="tel:+555133561123">Telefone (51) 3356-1123</a></li>
        <li><a href="https://www.instagram.com/sul.andaimes/" target="_blank" rel="noopener">Instagram @sul.andaimes</a></li>
        <li><a href="https://www.facebook.com/profile.php?id=61597069478077" target="_blank" rel="noopener">Facebook</a></li>
        <li>Segunda a sexta, horário comercial</li>
      </ul>
    </div>
    <div>
      <h3>Onde estamos</h3>
      <address><a href="https://www.google.com/maps/search/?api=1&amp;query=Estrada+Jos%C3%A9+Zingano+586+Cachoeirinha+RS" target="_blank" rel="noopener">Estrada José Zingano, 586, Pav. 01<br>Distrito Industrial<br>Cachoeirinha/RS · CEP 94930-280</a></address>
      <p style="margin-top:14px">Locação em todo o Rio Grande do Sul.<br>Registro no CREA-RS.</p>
    </div>
  </div>
  <div class="wrap base">
    <span>© 2001-2026 Sul Andaimes e Locações Ltda. · CNPJ 04.589.078/0001-44</span>
    <span>Andaimes suspensos conforme NR 18 e ABNT 6494</span>
  </div>
</footer>
<a class="zap" href="{zap}" target="_blank" rel="noopener" aria-label="Chamar no WhatsApp"><svg aria-hidden="true"><use href="#wa"/></svg></a>
<dialog id="lead" class="lead" aria-labelledby="lead-t">
  <form novalidate>
    <button type="button" class="fecha" aria-label="Fechar" onclick="this.closest('dialog').close()">×</button>
    <p class="eyebrow">Orçamento sem compromisso</p>
    <h2 id="lead-t" class="display">Conte sobre a sua obra</h2>
    <p class="lead-sub">Respondemos em horário comercial pelo WhatsApp.</p>
    <label>Seu nome<input name="nome" autocomplete="name" maxlength="80" required></label>
    <label>WhatsApp com DDD<input name="telefone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="(51) 99999-9999" required></label>
    <label>Cidade da obra<input name="cidade" autocomplete="address-level2" maxlength="60"></label>
    <label>O que você precisa?<select name="servico">
      <option>Balancim (fachada)</option><option>Mini grua</option><option>Grua de grande porte</option><option>Desenho técnico / montagem</option><option>Compra de equipamento</option><option>Outro</option>
    </select></label>
    <label>Detalhes (opcional)<textarea name="detalhe" rows="2" maxlength="300" placeholder="Altura, prazo, tipo de serviço..."></textarea></label>
    <label class="isca" aria-hidden="true">Site<input name="site" tabindex="-1" autocomplete="off"></label>
    <label class="aceite"><input type="checkbox" name="aceite" required><span>Autorizo a Sul Andaimes a usar estes dados para responder ao meu pedido (<a href="politica-de-privacidade.html" target="_blank">Política de Privacidade</a>).</span></label>
    <p class="erro" role="alert"></p>
    <button class="btn" type="submit">Enviar pedido</button>
  </form>
  <div class="ok" hidden>
    <p class="eyebrow">Pedido recebido</p>
    <h2 class="display">Obrigado! Já estamos com o seu pedido.</h2>
    <p>Nossa equipe chama você no WhatsApp em horário comercial. Se preferir adiantar, fale agora:</p>
    <a class="btn" data-direto href="#" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#wa"/></svg>Falar agora no WhatsApp</a>
  </div>
</dialog>
<script src="assets/site.js?v=5" defer></script>
<script src="assets/lead.js?v=5" defer></script>"""


def monta(nome):
    cur = lambda h: ' aria-current="page"' if h == nome else ""
    links = "".join(f'<a href="{h}"{cur(h)}>{t}</a>' for h, t in MENU)
    lista = "".join(f'<li><a href="{h}">{t}</a></li>' for h, t in MENU)
    return TOPO.format(links=links, zap=ZAP), RODAPE.format(lista=lista, zap=ZAP)


for p in pathlib.Path(__file__).parent.glob("*.html"):
    if p.name.startswith("politica"):
        continue
    topo, rodape = monta(p.name)
    s = p.read_text(encoding="utf-8")
    s = re.sub(r"<!--topo-->.*?<!--/topo-->", lambda _: f"<!--topo-->\n{topo}\n<!--/topo-->", s, flags=re.S)
    s = re.sub(r"<!--rodape-->.*?<!--/rodape-->", lambda _: f"<!--rodape-->\n{rodape}\n<!--/rodape-->", s, flags=re.S)
    p.write_text(s, encoding="utf-8")
    print("ok", p.name)
