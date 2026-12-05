// Prédio em 3D (isométrico, SVG puro) para o "Monte seu pedido": altura, andares e o equipamento indicado.
const ISO = { cx: 200, cy: 440, w: 96, d: 72, max: 280 }; // canto da frente, largura (esq.), fundo (dir.), altura máx. em px
const L = [-0.866, -0.5], R = [0.866, -0.5];
const pt = (a, b, h) => [ISO.cx + L[0] * a + R[0] * b, ISO.cy + L[1] * a + R[1] * b - h]; // a: ao longo da face esq., b: da dir., h: altura
const poly = (pts, cor, extra = '') => `<polygon points="${pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="${cor}" ${extra}/>`;
const linha = (p, q, cor, w = 1.5, extra = '') => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${cor}" stroke-width="${w}" ${extra}/>`;

// qual equipamento indicar (indicação inicial; a equipe técnica confirma)
const escolheEquip = (serv, m) => serv === 'fachada' ? (m <= 30 ? 'balancim' : 'eletrico')
  : serv === 'vidro' ? 'eletrico' : serv === 'material' ? (m <= 100 ? 'mini' : 'grua') : 'grua';
const alturaPx = m => 34 + Math.min(m, 120) / 120 * (ISO.max - 34);

const chao = () => {
  const g = [], a0 = -150, a1 = 210, b0 = -70, b1 = 240;
  const p = (a, b) => [ISO.cx + L[0] * a + R[0] * b, ISO.cy + 6 + L[1] * a + R[1] * b];
  for (let a = a0; a <= a1; a += 30) g.push(linha(p(a, b0), p(a, b1), 'rgba(255,255,255,.05)', 1));
  for (let b = b0; b <= b1; b += 30) g.push(linha(p(a0, b), p(a1, b), 'rgba(255,255,255,.05)', 1));
  return `<ellipse cx="${ISO.cx + 10}" cy="${ISO.cy + 14}" rx="150" ry="40" fill="rgba(0,0,0,.35)" filter="url(#borra)"/>` + g.join('');
};

const predio = (H, andares) => {
  const { w, d } = ISO, out = [];
  out.push(poly([pt(0, 0, 0), pt(w, 0, 0), pt(w, 0, H), pt(0, 0, H)], 'url(#faceE)'));
  out.push(poly([pt(0, 0, 0), pt(0, d, 0), pt(0, d, H), pt(0, 0, H)], 'url(#faceD)'));
  out.push(poly([pt(0, 0, H), pt(w, 0, H), pt(w, d, H), pt(0, d, H)], '#F6F4F0'));
  const hA = H / andares, cols = n => [...Array(n).keys()];
  for (let i = 0; i < andares; i++) {
    const z = i * hA;
    if (i) { out.push(linha(pt(0, 0, z), pt(w, 0, z), 'rgba(0,0,0,.10)', 1), linha(pt(0, 0, z), pt(0, d, z), 'rgba(0,0,0,.14)', 1)); }
    if (hA < 5) continue; // prédio muito alto: só as lajes, sem janela
    const jz = z + hA * .28, jh = hA * .5;
    cols(4).forEach(c => { const a = 8 + c * 22; out.push(poly([pt(a, 0, jz), pt(a + 14, 0, jz), pt(a + 14, 0, jz + jh), pt(a, 0, jz + jh)], c % 2 ? '#6F8FAD' : '#5E7E9C')); });
    cols(3).forEach(c => { const b = 9 + c * 21; out.push(poly([pt(0, b, jz), pt(0, b + 13, jz), pt(0, b + 13, jz + jh), pt(0, b, jz + jh)], '#4A6680')); });
  }
  out.push(linha(pt(0, 0, 0), pt(0, 0, H), 'rgba(255,255,255,.6)', 1.2)); // quina com luz
  return out.join('');
};

const balancim = (H, motor) => {
  const { d } = ISO, z = H * .42, off = 12, b0 = 6, b1 = d - 6, P = (b, h, o = off) => { const p = pt(-o, b, h); return p; };
  const viga = [P(b0, H + 4, 0), P(b0, H + 4, off + 4), P(b1, H + 4, 0), P(b1, H + 4, off + 4)];
  return `<g>${linha(viga[0], viga[1], '#F49717', 4)}${linha(viga[2], viga[3], '#F49717', 4)}
    <g class="sobe">${linha(P(b0, H + 4), P(b0, z + 12), '#DDE1E5', 1)}${linha(P(b1, H + 4), P(b1, z + 12), '#DDE1E5', 1)}
    ${poly([P(b0 - 2, z, off - 4), P(b1 + 2, z, off - 4), P(b1 + 2, z, off + 6), P(b0 - 2, z, off + 6)], '#C77A0E')}
    ${poly([P(b0 - 2, z, off + 6), P(b1 + 2, z, off + 6), P(b1 + 2, z + 12, off + 6), P(b0 - 2, z + 12, off + 6)], 'none', 'stroke="#F49717" stroke-width="2"')}
    ${poly([P(b0 - 2, z - 3, off + 6), P(b1 + 2, z - 3, off + 6), P(b1 + 2, z, off + 6), P(b0 - 2, z, off + 6)], '#F49717')}
    ${motor ? poly([P(b0 + 2, z, off + 6), P(b0 + 10, z, off + 6), P(b0 + 10, z + 7, off + 6), P(b0 + 2, z + 7, off + 6)], '#12602D') : ''}</g></g>`;
};

const gancho = (topo, cabo, carga) => `<g class="balanca" style="transform-origin:${topo[0].toFixed(1)}px ${topo[1].toFixed(1)}px">${linha(topo, cabo, '#DDE1E5', 1)}<rect x="${(cabo[0] - carga / 2).toFixed(1)}" y="${cabo[1].toFixed(1)}" width="${carga}" height="${carga * .6}" rx="1" fill="#12602D"/></g>`;

const miniGrua = H => {
  const b = ISO.d - 20, base = pt(4, b, H), topo = pt(4, b, H + 34), ponta = pt(-46, b, H + 34);
  return `<g>${linha(base, topo, '#F49717', 5)}${linha(pt(18, b, H + 34), ponta, '#F49717', 4)}${linha(pt(4, b, H + 22), pt(-16, b, H + 34), '#C77A0E', 2)}
    ${gancho(ponta, pt(-46, b, 18), 18)}</g>`;
};

const grua = H => {
  const a = ISO.w + 22, b = -30, alto = Math.max(H + 56, 150), g = [];
  g.push(poly([pt(a - 6, b - 6, 0), pt(a + 16, b - 6, 0), pt(a + 16, b + 16, 0), pt(a - 6, b + 16, 0)], '#4A5056'), poly([pt(a - 6, b - 6, 0), pt(a + 16, b - 6, 0), pt(a + 16, b - 6, 6), pt(a - 6, b - 6, 6)], '#5A6168'));
  for (const [da, db] of [[0, 0], [10, 0], [0, 10], [10, 10]]) g.push(linha(pt(a + da, b + db, 0), pt(a + da, b + db, alto), '#F49717', 1.6));
  for (let z = 0; z < alto; z += 16) g.push(linha(pt(a, b, z), pt(a + 10, b, z + 16), '#F49717', 1), linha(pt(a, b, z), pt(a, b + 10, z + 16), '#E08A12', 1));
  const topo = pt(a + 5, b + 5, alto), cume = pt(a + 5, b + 5, alto + 30), ponta = pt(a - 230, b + 5, alto), contra = pt(a + 46, b + 5, alto);
  g.push(linha(contra, ponta, '#F49717', 4), linha(topo, cume, '#F49717', 3), linha(cume, ponta, '#DDE1E5', 1), linha(cume, contra, '#DDE1E5', 1));
  const cp = pt(a + 42, b + 5, alto + 2);
  g.push(`<rect x="${(cp[0] - 9).toFixed(1)}" y="${cp[1].toFixed(1)}" width="18" height="13" fill="#3A4046"/>`);
  g.push(gancho(pt(a - 200, b + 5, alto), pt(a - 200, b + 5, Math.max(30, alto - 110)), 26));
  return `<g>${g.join('')}</g>`;
};

const DEFS = `<defs><linearGradient id="faceE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEECE8"/><stop offset="1" stop-color="#D9D5CE"/></linearGradient>
<linearGradient id="faceD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BDB8B0"/><stop offset="1" stop-color="#A39E96"/></linearGradient>
<filter id="borra"><feGaussianBlur stdDeviation="8"/></filter></defs>`;

const cena = (m, tipo) => {
  const H = alturaPx(m), andares = Math.max(1, Math.round(m / 3));
  const eq = tipo === 'grua' ? grua(H) : tipo === 'mini' ? miniGrua(H) : balancim(H, tipo === 'eletrico');
  return DEFS + chao() + predio(H, andares) + eq;
};

if (typeof module !== 'undefined') module.exports = { escolheEquip, alturaPx, cena };
if (typeof window !== 'undefined') window.Predio3D = { escolheEquip, cena };
