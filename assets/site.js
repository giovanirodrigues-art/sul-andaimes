const ZAP = '5551981467518';
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// menu do celular
const abre = document.querySelector('.abre-menu'), menu = document.getElementById('menu');
abre?.addEventListener('click', () => {
  const aberto = menu.classList.toggle('aberto');
  abre.setAttribute('aria-expanded', aberto);
});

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

// simulador: serviço + altura -> prédio em 3D, indicação e mensagem pronta
const monta = document.getElementById('monta');
if (monta && window.Predio3D) {
  const alt = monta.querySelector('#altura'), svg = monta.querySelector('svg');
  const EQ = {
    balancim: ['Balancim manual ou elétrico', 'Plataforma suspensa para trabalhar na fachada. Em prédio baixo o manual resolve; o elétrico poupa tempo de subida.', 'balancins'],
    eletrico: ['Balancim elétrico', 'Plataforma suspensa com motor: sobe e desce no comando, com trava anti-queda automática.', 'balancins'],
    mini: ['Mini grua GSA 500', 'Fabricação própria. Sobe material entre os andares, com controle remoto sem fio, até 100 m.', 'mini-grua'],
    grua: ['Grua de grande porte', 'Torre e lança para carga pesada em obra vertical, com montagem e telescopagem pela nossa equipe.', 'gruas'],
  };
  const NOME = { fachada: 'pintura/reboco de fachada', vidro: 'vidro, ACM ou revestimento', material: 'subir material entre andares', carga: 'carga pesada' };
  let atual = +alt.value, quadro = 0;

  // o prédio cresce até a altura nova em vez de pular
  const anima = (alvo, tipo) => {
    cancelAnimationFrame(quadro);
    const de = atual, t0 = performance.now(), dur = calmo ? 0 : 260;
    const passo = t => {
      const p = dur ? Math.min((t - t0) / dur, 1) : 1;
      atual = de + (alvo - de) * (1 - Math.pow(1 - p, 3));
      svg.innerHTML = Predio3D.cena(Math.round(atual), tipo);
      if (p < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
  };

  const atualiza = () => {
    const m = +alt.value, serv = monta.querySelector('input[name=serv]:checked').value, tipo = Predio3D.escolheEquip(serv, m), [nome, txt, ancora] = EQ[tipo];
    monta.querySelector('.metros').textContent = m;
    alt.style.setProperty('--p', `${(m - 3) / 117 * 100}%`);
    monta.querySelector('.andares').textContent = Math.max(1, Math.round(m / 3));
    alt.setAttribute('aria-valuetext', `${m} metros`);
    monta.querySelector('.indicacao h3').textContent = nome;
    monta.querySelector('.indicacao p').textContent = txt;
    monta.querySelector('.ver').href = `equipamentos.html#${ancora}`;
    const msg = `Olá! Quero um orçamento. Serviço: ${NOME[serv]}. Altura da obra: cerca de ${m} m. Vi no site a indicação: ${nome}. Cidade da obra: `;
    monta.querySelector('.pedir').href = `https://wa.me/${ZAP}?text=${encodeURIComponent(msg)}`;
    anima(m, tipo);
  };
  monta.addEventListener('input', atualiza);
  atualiza();
}
