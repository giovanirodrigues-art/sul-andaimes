// Captura de lead: todo botão de orçamento abre o formulário; o lead vai para a planilha com a origem
// e só depois a pessoa pode seguir para o WhatsApp.
const LEAD_URL = ''; // URL /exec do Apps Script (planilha de leads). Vazio = só abre o WhatsApp com os dados.
const ZAP_NUM = '5551981467518';
const PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];

// de onde a pessoa veio: UTM vence; senão o site que mandou; senão direto
const classificaOrigem = (busca, referrer, host) => {
  const q = new URLSearchParams(busca), o = {};
  PARAMS.forEach(k => { if (q.get(k)) o[k] = q.get(k).slice(0, 120); });
  let ref = '';
  try { ref = referrer ? new URL(referrer).hostname.replace(/^www\./, '') : ''; } catch { ref = ''; }
  if (ref === host) ref = '';
  const canal = o.utm_source ? o.utm_source.toLowerCase()
    : o.gclid ? 'google ads' : o.fbclid ? 'facebook/instagram'
    : /instagram/.test(ref) ? 'instagram' : /facebook|fb\.com/.test(ref) ? 'facebook'
    : /google\./.test(ref) ? 'google (busca)' : /bing|yahoo|duckduckgo/.test(ref) ? 'busca' : ref || 'direto';
  return { ...o, canal, referrer: ref };
};

const soDigitos = s => String(s || '').replace(/\D/g, '');
const telefoneOk = s => { const d = soDigitos(s).replace(/^55(?=\d{10,11}$)/, ''); return d.length === 10 || d.length === 11; };

if (typeof module !== 'undefined') module.exports = { classificaOrigem, telefoneOk };

if (typeof document !== 'undefined') {
  // 1º toque fica guardado (quem chegou pelo Instagram e voltou direto depois continua "instagram")
  const agora = classificaOrigem(location.search, document.referrer, location.hostname);
  const temSinal = agora.canal !== 'direto';
  let primeiro = null;
  try { primeiro = JSON.parse(localStorage.getItem('sa_origem')); } catch { primeiro = null; }
  if (!primeiro) { primeiro = { ...agora, entrada: location.pathname, quando: new Date().toISOString() }; try { localStorage.setItem('sa_origem', JSON.stringify(primeiro)); } catch {} }
  if (temSinal) { try { sessionStorage.setItem('sa_ultima', JSON.stringify(agora)); } catch {} }
  const ultima = () => { try { return JSON.parse(sessionStorage.getItem('sa_ultima')) || agora; } catch { return agora; } };

  const dlg = document.getElementById('lead'), form = dlg?.querySelector('form');
  let contexto = { botao: '', detalhe: '' };

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="wa.me/"]');
    if (!a || !dlg || a.dataset.direto !== undefined) return;
    e.preventDefault();
    const txt = new URL(a.href).searchParams.get('text') || '';
    contexto = { botao: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 80), detalhe: txt.replace(/^Olá! ?/, '').slice(0, 300) };
    form.hidden = false; dlg.querySelector('.ok').hidden = true;
    form.querySelector('[name=detalhe]').value = contexto.detalhe.replace(/Quero um orçamento\.? ?/, '').replace(/Cidade da obra: $/, '');
    dlg.showModal();
    form.querySelector('[name=nome]').focus();
  });
  dlg?.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(form), erro = form.querySelector('.erro');
    if (f.get('site')) return; // campo isca: robô
    if (!String(f.get('nome')).trim()) { erro.textContent = 'Escreva o seu nome.'; form.nome.focus(); return; }
    if (!telefoneOk(f.get('telefone'))) { erro.textContent = 'Confira o WhatsApp com DDD, ex.: (51) 99999-9999.'; form.telefone.focus(); return; }
    if (!f.get('aceite')) { erro.textContent = 'Marque a autorização para podermos responder.'; return; }
    erro.textContent = '';
    const u = ultima(), dados = {
      nome: f.get('nome'), telefone: soDigitos(f.get('telefone')), cidade: f.get('cidade'), servico: f.get('servico'), detalhe: f.get('detalhe'),
      canal: u.canal, utm_source: u.utm_source || '', utm_medium: u.utm_medium || '', utm_campaign: u.utm_campaign || '', utm_content: u.utm_content || '', utm_term: u.utm_term || '',
      clique_id: u.gclid ? 'gclid' : u.fbclid ? 'fbclid' : '', referrer: u.referrer || '',
      primeiro_canal: primeiro.canal, primeira_entrada: primeiro.entrada, primeira_visita: primeiro.quando,
      pagina: location.pathname, botao: contexto.botao, tela: `${innerWidth}x${innerHeight}`,
    };
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Enviando...';
    if (LEAD_URL) {
      try { await fetch(LEAD_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(dados) }); }
      catch { erro.textContent = 'Não conseguimos enviar agora. Use o botão do WhatsApp abaixo.'; }
    }
    btn.disabled = false; btn.textContent = 'Enviar pedido';
    const msg = `Olá! Sou ${dados.nome}. Quero um orçamento: ${dados.servico}${dados.cidade ? ', obra em ' + dados.cidade : ''}. ${dados.detalhe}`.trim();
    dlg.querySelector('.ok a').href = `https://wa.me/${ZAP_NUM}?text=${encodeURIComponent(msg)}`;
    form.hidden = true; dlg.querySelector('.ok').hidden = false;
    // ponytail: sem planilha ligada ainda, o pedido segue pelo WhatsApp com a origem no fim (para não perder o lead)
    if (!LEAD_URL) open(`https://wa.me/${ZAP_NUM}?text=${encodeURIComponent(msg + ' [origem: ' + dados.canal + ']')}`, '_blank', 'noopener');
    window.dataLayer?.push({ event: 'lead', canal: dados.canal });
  });
}
