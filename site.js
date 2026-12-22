(() => {
  const raiz = document.documentElement, $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion:reduce)'), lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = x => (x = lim(x), x * x * (3 - 2 * x)), mix = (a, b, t) => a + (b - a) * t;
  const cor = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  // Uma linha por hora do dia: céu alto, céu baixo, mar, listra, serra longe, serra perto, sol | x, altura e raio do sol | tamanho da serra | luz da festa
  const ceus = [
    ['#0f3fb0', '#8fbcf4', '#0b2c7a', '#ffffff', '#3f76d4', '#071d52', '#e5262c', 0, .2, .3, .6, 0],
    ['#7db9f5', '#eaf4ff', '#1a5cc0', '#ffffff', '#a9cdf0', '#12504f', '#f6b92b', .52, .36, .075, .6, 0],
    ['#c4e3fb', '#ffffff', '#0f7ac4', '#ffffff', '#b7dcec', '#1c6b52', '#f6b92b', -.5, .47, .1, .62, 0],
    ['#f6b92b', '#fde7ad', '#14418f', '#fbe7b4', '#e5a04a', '#12305f', '#e5262c', .52, .16, .13, .62, 0],
    ['#a5131c', '#e5402c', '#0c2560', '#f58a5a', '#a01a2c', '#2a0d2e', '#f6b92b', -.45, .05, .19, .6, .12],
    ['#040b22', '#12296a', '#07153d', '#24489f', '#0f2358', '#020614', '#3a5fc2', .62, .38, .05, .7, 1],
    ['#0f3fb0', '#8fbcf4', '#0b2c7a', '#ffffff', '#3f76d4', '#071d52', '#e5262c', .48, .13, .2, .6, 0],
  ].map(c => ({ C: c.slice(0, 7).flatMap(cor), n: c.slice(7) }));


  // Vídeos: só carregam quando a pessoa pede.
  const tela = $('#tela'), botoes = $$('[data-video]');
  function cartaz(b) {
    const t = document.createElement('button'); t.type = 'button'; const i = document.createElement('i'), n = document.createElement('b'), s = document.createElement('span');
    n.textContent = $('strong', b).textContent; s.textContent = 'Tocar vídeo do Instagram'; t.append(i, n, s); tela.replaceChildren(t); medir(b);
    t.onclick = () => { const f = document.createElement('iframe'); f.src = `https://www.instagram.com/reel/${b.dataset.video}/embed/`; f.title = 'Vídeo: ' + n.textContent; f.allow = 'autoplay; encrypted-media; fullscreen'; f.scrolling = 'no'; tela.replaceChildren(f); f.focus(); };
  }
  function medir(b) { tela.style.height = 65 + tela.clientWidth * (b.dataset.forma === 'alto' ? 1.25 : .5625) + 'px'; }
  const ativo = () => botoes.find(b => b.getAttribute('aria-pressed') === 'true');
  botoes.forEach(b => b.onclick = () => { botoes.forEach(x => x.setAttribute('aria-pressed', x === b)); cartaz(b); if (innerWidth <= 800) tela.scrollIntoView({ block: 'center' }); }); cartaz(botoes[0]);

  // Mede as seções uma vez e a cada mudança de tamanho; a rolagem só faz contas.
  const secoes = $$('[data-ceu]'), caps = $$('.capitulo'), links = $$('nav a'), canoa = $('#canoa'), remo = $('#remo'), b1 = $('#braco1'), b2 = $('#braco2'), remador = $('#remador');
  let M, cena = window.Cena; if (!cena) raiz.classList.add('sem-gl');
  const topo = e => e.getBoundingClientRect().top + scrollY;
  function medidas() { M = { vh: innerHeight, vw: innerWidth, total: raiz.scrollHeight - innerHeight, s: secoes.map(e => ({ n: +e.dataset.ceu, t: topo(e) })), c: caps.map(e => ({ t: topo(e), h: e.offsetHeight, x: $('.texto', e) })), l: links.map(a => topo($(a.hash))) }; medir(ativo()); solDoRetrato(); paradas(); }
  // O sol do primeiro capítulo fica exatamente atrás do retrato, então os raios saem dele.
  function solDoRetrato() {
    const f = $('.retrato'), t = f.closest('.texto'), r = f.getBoundingClientRect(), rt = t.getBoundingClientRect(), L = $('#cena').clientWidth, A = $('#cena').clientHeight, asp = L / A, H = cena ? cena.H() : 0;
    const cx = r.left + r.width / 2, cy = parseFloat(getComputedStyle(t).top) + r.top - rt.top + r.height / 2;
    ceus[1].n[0] = (cx - L / 2) / A * 1.7 / Math.min(asp, 1.7); ceus[1].n[1] = .5 - cy / A - H; ceus[1].n[2] = (r.width / 2 - 3) / A / Math.min(1, .45 + asp * .45);
  }
  // Cada palavra do título sobe por conta própria.
  $$('.capitulo h2').forEach(h => { const ps = h.textContent.trim().split(/\s+/); h.replaceChildren(...ps.flatMap((p, i) => { const f = document.createElement('span'), d = document.createElement('span'); f.className = 'pal'; d.textContent = p; d.style.setProperty('--i', i); f.append(d); return i ? [' ', f] : [f]; })); });

  const rola = window.Rolagem(calmo), livres = $$('.feitos,.eventos,.ideias');
  function paradas() {
    const fim = M.total, cs = M.c.map((c, i) => { const p = Math.round(c.t + (i === M.c.length - 1 ? .35 : (c.h / M.vh - 1) * .42) * M.vh); return [Math.min(p, fim), i === M.c.length - 1 ? fim : p]; });
    M.livres = livres.map(e => { const t = Math.round(topo(e)); return [t, Math.max(t, Math.round(t + e.offsetHeight - M.vh))]; });
    M.p = [[0, 0], ...cs, ...M.livres].sort((a, b) => a[0] - b[0]); rola.definir(M.p);
    M.alvo = { inicio: 0, historia: cs[0][0], proxima: cs[cs.length - 1][0] }; livres.forEach((e, i) => { M.alvo[e.id] = M.livres[i][0]; });
  }
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.hash.slice(1), s = document.getElementById(id); if (!s) return; e.preventDefault(); history.replaceState(null, '', a.hash); rola.ir(M.alvo[id], () => { s.tabIndex = -1; s.focus({ preventScroll: true }); }); });

  let y = scrollY, ant = scrollY, fase = .6, tempo = 0, ultimo = 0, inicio = 0, media = 16, queda = 0;
  const E = { T: 0, Alt: 1, Via: 0, Luz: 0, Nome: 1, Sobe: 0, C: new Float32Array(21), Sol: new Float32Array(4) };

  function quadro(agora) {
    if (!document.hidden) requestAnimationFrame(quadro);
    const dt = Math.min(.05, (agora - ultimo) / 1000 || .016); if (ultimo && agora - ultimo < 250) media = mix(media, agora - ultimo, .04); if (media > 21 && agora - inicio > 2500 && agora - queda > 1200 && cena) { queda = agora; cena.baixar(); } ultimo = agora;
    const parado = calmo.matches; y = parado ? scrollY : mix(y, scrollY, 1 - Math.exp(-dt * 9)); const vel = (y - ant) / dt / M.vh; ant = y;
    if (!parado) { tempo += dt; fase += dt * (1.5 + lim(Math.abs(vel) * 3.2, 0, 7)); }
    let k = 0; M.s.forEach((s, i) => { if (i) k += (s.n - M.s[i - 1].n) * suave((y + M.vh * .5 - s.t + M.vh * .28) / (M.vh * .56)); });
    const a = ceus[Math.floor(k)], b = ceus[Math.min(6, Math.floor(k) + 1)], f = k % 1; for (let i = 0; i < 21; i++) E.C[i] = mix(a.C[i], b.C[i], f); const n = a.n.map((v, i) => mix(v, b.n[i], f));
    const intro = parado ? 1 : 1 - Math.pow(1 - lim((agora - inicio) / 1900), 4), sobe = y / M.vh;
    E.T = tempo; E.Via = y / M.vh * .11 + tempo * .006; E.Alt = n[3]; E.Luz = n[4]; E.Sol[0] = n[0]; E.Sol[1] = n[1] - (1 - intro) * .4; E.Sol[2] = n[2]; E.Nome = 1 - suave(k * 1.6); E.Sobe = sobe * .75 + (1 - intro) * .5;
    const coberto = scrollY > M.livres[0][0] + 2 && scrollY < M.livres[0][1] - 2; if (cena && !coberto) cena.desenhar(E); if (parado !== quadro.p || !parado) canoa.style.setProperty('--rastro', (1 + lim(Math.abs(vel) * .35)).toFixed(2)); quadro.p = parado;
    // canoa: atravessa a tela conforme a página avança
    const p = y / M.total, cel = M.vw <= 800, onda = Math.sin(tempo * 1.3), x = mix(M.vw * (cel ? .42 : .52), M.vw * (cel ? .5 : .74), .5 - .5 * Math.cos(p * Math.PI * 5)), Y = M.vh * (cel ? .775 : .72) + onda * 5;
    canoa.style.transform = `translate(${x}px,${Y}px) rotate(${Math.sin(tempo * 1.05) * 1.6 + lim(vel * 1.2, -4, 4)}deg)`;
    const cx = 246 + 30 * Math.cos(fase), cyy = 112 - 16 * Math.max(0, Math.sin(fase)), ang = -24 * Math.cos(fase); remo.setAttribute('transform', `translate(${cx} ${cyy}) rotate(${ang})`);
    const r = ang * Math.PI / 180, no = d => [cx - Math.sin(r) * d, cyy + Math.cos(r) * d], g1 = no(-68), g2 = no(8); remador.setAttribute('transform', `rotate(${5 * Math.cos(fase)} 190 164)`);
    b1.setAttribute('d', `M206 108Q${(206 + g1[0]) / 2 + 6} ${(108 + g1[1]) / 2 + 16} ${g1[0]} ${g1[1]}`); b2.setAttribute('d', `M200 112Q${(200 + g2[0]) / 2} ${(112 + g2[1]) / 2 + 18} ${g2[0]} ${g2[1]}`);
    M.c.forEach((c, i) => { const q = (scrollY - c.t) / M.vh, fim = c.h / M.vh - 1, v = i === M.c.length - 1 ? suave((q + .3) / .4) : suave((q + .3) / .4) * suave((fim + .04 - q) / .28), s = v.toFixed(3); if (c.v !== s) { c.v = s; c.x.style.setProperty('--v', s); c.x.style.pointerEvents = v < .3 ? 'none' : ''; } });
    let at = -1; M.l.forEach((t, i) => { if (scrollY + M.vh * .4 >= t) at = i; }); if (at !== quadro.at) { quadro.at = at; links.forEach((l, i) => i === at ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')); }
  }
  document.fonts.load('900 100px Titulo').catch(() => {}).then(() => { medidas(); cena && cena.tamanho(); inicio = performance.now(); const h = M.alvo[location.hash.slice(1)]; if (h) scrollTo({ top: h, behavior: 'instant' }); requestAnimationFrame(quadro); raiz.classList.add('pronto'); });
  let larg = innerWidth, espera; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => { medidas(); if (cena && (innerWidth !== larg || innerWidth > 800)) { cena.tamanho(); larg = innerWidth; } }, 120); });
  new ResizeObserver(() => M && medidas()).observe($('main'));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { ultimo = 0; requestAnimationFrame(quadro); } });
})();
