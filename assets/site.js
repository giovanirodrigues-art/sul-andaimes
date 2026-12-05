document.documentElement.classList.add('js');
const ZAP = '5551981467518';
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// menu do celular
const abre = document.querySelector('.abre-menu'), menu = document.getElementById('menu');
abre?.addEventListener('click', () => {
  const aberto = menu.classList.toggle('aberto');
  abre.setAttribute('aria-expanded', aberto);
});

// aparecer ao rolar + contadores
const conta = el => {
  const fim = +el.dataset.conta, t0 = performance.now(), dur = 1400;
  const passo = t => { const p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(fim * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); };
  calmo ? el.textContent = fim : requestAnimationFrame(passo);
};
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('visivel');
  e.target.querySelectorAll('[data-conta]').forEach(conta);
  io.unobserve(e.target);
}), { threshold: .15 });
document.querySelectorAll('.revela, .numeros').forEach(el => io.observe(el));

// galeria: abre a foto grande
const dlg = document.querySelector('dialog.zoom');
document.querySelectorAll('.galeria button').forEach(b => b.addEventListener('click', () => {
  const img = b.querySelector('img');
  dlg.querySelector('img').src = img.src;
  dlg.querySelector('img').alt = img.alt;
  dlg.querySelector('p').textContent = b.querySelector('.leg')?.textContent || '';
  dlg.showModal();
}));
dlg?.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

// monte seu pedido: altura + serviço -> indicação e mensagem pronta no WhatsApp
const monta = document.getElementById('monta');
if (monta) {
  const alt = monta.querySelector('#altura'), svg = monta.querySelector('svg'), tag = monta.querySelector('.altura-tag');
  const EQ = {
    balancim: ['Balancim manual ou elétrico', 'Plataforma suspensa para trabalhar na fachada. Em prédio baixo o manual resolve; o elétrico poupa tempo de subida.', 'balancins'],
    eletrico: ['Balancim elétrico', 'Plataforma suspensa com motor: sobe e desce no comando, com trava anti-queda automática.', 'balancins'],
    mini: ['Mini grua GSA 500', 'Fabricação própria. Sobe material entre os andares, com controle remoto sem fio, até 100 m.', 'mini-grua'],
    grua: ['Grua de grande porte', 'Torre e lança para carga pesada em obra vertical, com montagem e telescopagem pela nossa equipe.', 'gruas'],
  };
  const escolhe = (serv, m) => serv === 'fachada' ? (m <= 30 ? 'balancim' : 'eletrico')
    : serv === 'vidro' ? 'eletrico' : serv === 'material' ? (m <= 100 ? 'mini' : 'grua') : 'grua';
  const NOME = { fachada: 'pintura/reboco de fachada', vidro: 'vidro, ACM ou revestimento', material: 'subir material entre andares', carga: 'carga pesada' };

  const desenha = (m, tipo) => {
    const H = 380, topo = H - (50 + m / 120 * 300), andares = Math.max(1, Math.round(m / 3));
    let linhas = '';
    for (let i = 1; i < andares; i++) { const y = H - (H - topo) * i / andares; linhas += `<line x1="62" x2="148" y1="${y}" y2="${y}"/>`; }
    let eq = '';
    if (tipo === 'balancim' || tipo === 'eletrico') {
      const y = topo + (H - topo) * .45;
      eq = `<g class="eq"><line x1="150" x2="150" y1="${topo - 6}" y2="${y}" stroke="#C9CDD2"/><line x1="182" x2="182" y1="${topo - 6}" y2="${y}" stroke="#C9CDD2"/><line x1="140" x2="190" y1="${topo - 6}" y2="${topo - 6}" stroke="#F49717" stroke-width="4"/><rect x="146" y="${y}" width="40" height="12" fill="#F49717"/><rect x="146" y="${y - 14}" width="40" height="14" fill="none" stroke="#F49717" stroke-width="2"/></g>`;
    } else if (tipo === 'mini') {
      eq = `<g class="eq"><line x1="105" x2="105" y1="${topo}" y2="${topo - 30}" stroke="#F49717" stroke-width="5"/><line x1="100" x2="170" y1="${topo - 30}" y2="${topo - 30}" stroke="#F49717" stroke-width="4"/><line x1="166" x2="166" y1="${topo - 30}" y2="${H - 40}" stroke="#C9CDD2"/><rect x="156" y="${H - 40}" width="20" height="14" fill="#12602D"/></g>`;
    } else {
      const t = Math.min(topo - 40, 330);
      eq = `<g class="eq"><rect x="24" y="${t}" width="10" height="${H - t}" fill="none" stroke="#F49717" stroke-width="3"/><line x1="0" x2="196" y1="${t}" y2="${t}" stroke="#F49717" stroke-width="5"/><line x1="176" x2="176" y1="${t}" y2="${t + 60}" stroke="#C9CDD2"/><rect x="166" y="${t + 60}" width="20" height="12" fill="#12602D"/></g>`;
    }
    svg.innerHTML = `<rect x="0" y="${H}" width="200" height="20" fill="#3A4046"/><rect x="60" y="${topo}" width="90" height="${H - topo}" fill="#E9E7E3"/><g stroke="#B9B5AD" stroke-width="1">${linhas}</g>${eq}`;
  };

  const atualiza = () => {
    const m = +alt.value, serv = monta.querySelector('input[name=serv]:checked').value, tipo = escolhe(serv, m), [nome, txt, ancora] = EQ[tipo];
    tag.textContent = `${m} m · ${Math.max(1, Math.round(m / 3))} andares`;
    alt.setAttribute('aria-valuetext', `${m} metros`);
    monta.querySelector('.indicacao h3').textContent = nome;
    monta.querySelector('.indicacao p').textContent = txt;
    monta.querySelector('.ver').href = `equipamentos.html#${ancora}`;
    const msg = `Olá! Quero um orçamento. Serviço: ${NOME[serv]}. Altura da obra: cerca de ${m} m. Vi no site a indicação: ${nome}. Cidade da obra: `;
    monta.querySelector('.pedir').href = `https://wa.me/${ZAP}?text=${encodeURIComponent(msg)}`;
    desenha(m, tipo);
  };
  monta.addEventListener('input', atualiza);
  atualiza();
}
