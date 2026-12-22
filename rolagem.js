// Um gesto leva ao próximo capítulo. Seções longas (feitos, eventos, ideias) rolam livremente por dentro.
window.Rolagem = calmo => {
  let paradas = [], anima = null, trava = 0, ultRoda = 0, ultForca = 0, dir = 1, antes = scrollY, toque = null, dedo = false, relogio;
  const curva = t => t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2, pula = y => scrollTo({ top: y, behavior: 'instant' });
  function ir(alvo, fim) {
    const de = scrollY, d = alvo - de; if (Math.abs(d) < 2) { fim && fim(); return; } if (calmo.matches) { pula(alvo); fim && fim(); return; }
    const eu = anima = { sentido: Math.sign(d), t0: performance.now() }, dura = Math.min(2300, 850 + 330 * Math.abs(d) / innerHeight);
    requestAnimationFrame(function passo(agora) { if (anima !== eu) return; const t = Math.min(1, Math.max(0, (agora - eu.t0) / dura)); pula(de + d * curva(t)); if (t < 1) requestAnimationFrame(passo); else { anima = null; trava = performance.now(); fim && fim(); } });
  }
  // null = deixe o navegador rolar; número = destino do gesto
  function destino(s) {
    const y = scrollY;
    if (s > 0) { if (paradas.some(p => y >= p[0] - 3 && y < p[1] - 4)) return null; const p = paradas.find(p => p[0] > y + 4); return p ? p[0] : null; }
    if (paradas.some(p => y > p[0] + 4 && y <= p[1] + 3)) return null; const p = paradas.filter(p => p[1] < y - 4).pop(); return p ? p[1] : null;
  }
  addEventListener('wheel', e => {
    if (calmo.matches || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const agora = performance.now(), s = Math.sign(e.deltaY), forca = Math.abs(e.deltaY), pausa = agora - ultRoda, novo = pausa > 180 || forca > ultForca * 1.6 + 6; ultRoda = agora; ultForca = forca;
    if (anima) { e.preventDefault(); if (s !== anima.sentido && agora - anima.t0 > 300 && novo) { const y = destino(s); if (y !== null) ir(y); } return; }
    if (agora - trava < 1000 && !novo) { e.preventDefault(); return; } // sobra do impulso do gesto anterior
    const y = destino(s); if (y !== null) { e.preventDefault(); ir(y); }
  }, { passive: false });
  addEventListener('touchstart', e => { dedo = true; toque = e.touches.length === 1 ? { y: e.touches[0].clientY, x: e.touches[0].clientX } : null; }, { passive: true });
  addEventListener('touchmove', e => {
    if (calmo.matches || !toque || e.touches.length > 1) return; const dy = toque.y - e.touches[0].clientY, dx = toque.x - e.touches[0].clientX;
    if (anima || toque.usado) { e.cancelable && e.preventDefault(); return; }
    if (!dy || Math.abs(dx) > Math.abs(dy)) return; const y = destino(Math.sign(dy)); if (y === null || !e.cancelable) return;
    e.preventDefault(); if (Math.abs(dy) > 22) { toque.usado = true; ir(y); }
  }, { passive: false });
  const solta = e => { dedo = e.touches.length > 0; assenta(); }; addEventListener('touchend', solta); addEventListener('touchcancel', solta);
  addEventListener('keydown', e => {
    if (calmo.matches || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return; const espaco = e.key === ' '; if (espaco && e.target.closest('a,button,summary')) return;
    const s = e.key === 'ArrowDown' || e.key === 'PageDown' || (espaco && !e.shiftKey) ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' || espaco ? -1 : 0; if (!s) return;
    if (anima) { e.preventDefault(); return; } const y = destino(s); if (y !== null) { e.preventDefault(); ir(y); }
  });
  // Barra de rolagem, impulso do dedo ou Tab pararam entre dois capítulos: completa o caminho.
  function assenta() { clearTimeout(relogio); relogio = setTimeout(() => { if (anima || dedo || calmo.matches) return; const perto = paradas.flat().sort((a, b) => Math.abs(a - scrollY) - Math.abs(b - scrollY))[0], y = Math.abs(perto - scrollY) < innerHeight * .3 ? perto : destino(dir); if (y === null) return; const p = paradas.some(p => scrollY >= p[0] - 4 && scrollY <= p[1] + 4); if (!p) ir(y); }, 220); }
  addEventListener('scroll', () => { if (scrollY !== antes) dir = Math.sign(scrollY - antes); antes = scrollY; if (!anima) assenta(); }, { passive: true });
  return { ir, definir(p) { paradas = p; } };
};
