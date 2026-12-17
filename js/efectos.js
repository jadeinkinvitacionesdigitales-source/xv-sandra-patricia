// Efectos opcionales (config.efectos): mariposas que vuelan, pétalos que caen y destellos al tocar.
// Todo es semitransparente y no bloquea los toques.
import { crear } from './comun.js';

const azar = (a, b) => a + Math.random() * (b - a);

const CSS = `
.efectos{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:150}
.petalo{position:absolute;top:-30px;border-radius:100% 0 100% 0;animation:caer linear infinite}
@keyframes caer{0%{transform:translate3d(0,0,0) rotate(0) rotateY(0)}50%{transform:translate3d(var(--dx),55vh,0) rotate(200deg) rotateY(180deg)}100%{transform:translate3d(0,110vh,0) rotate(400deg) rotateY(360deg)}}
.mariposa{position:absolute;left:0;top:0;opacity:.65;will-change:transform}
.mariposa svg{display:block;width:100%;height:auto;overflow:visible}
.mariposa .ala{transform-origin:30px 25px;animation:aletear .32s ease-in-out infinite alternate}
@keyframes aletear{to{transform:scaleX(.25)}}
.chispa{position:absolute;width:12px;height:16px;border-radius:100% 0 100% 0;opacity:0}
`;

const ala = (color) => `<g class="ala">
<path d="M30 24C22 2 2 0 3 13c1 11 13 15 27 13C18 28 9 36 15 43c6 6 13-4 15-15" fill="${color}" stroke="#6d4a80" stroke-width=".8"/>
<path d="M30 24C38 2 58 0 57 13c-1 11-13 15-27 13 12 2 21 10 15 17-6 6-13-4-15-15" fill="${color}" stroke="#6d4a80" stroke-width=".8"/></g>
<path d="M30 17v22M30 17c-2-6-5-8-7-9M30 17c2-6 5-8 7-9" stroke="#4d3560" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;

export default function efectos(opciones = {}) {
  if (document.querySelector('.efectos')) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colores = opciones.colores || ['#d5b9e6', '#b58bc6', '#f3c9d8'];
  const color = () => colores[Math.floor(Math.random() * colores.length)];
  const capa = crear('div', { clase: 'efectos', 'aria-hidden': 'true' });
  document.head.append(crear('style', {}, CSS));
  document.body.append(capa);

  for (let i = 0; i < (opciones.petalos ?? 16); i++) {
    const p = crear('span', { clase: 'petalo' });
    const t = azar(9, 17);
    const d = azar(9, 17);
    p.style.cssText = `left:${azar(0, 100)}%;width:${t}px;height:${t * 1.3}px;background:${color()};opacity:${azar(.35, .65)};--dx:${azar(-60, 60)}px;animation-duration:${d}s;animation-delay:-${azar(0, d)}s`;
    capa.append(p);
  }

  // Mariposas: van de un punto a otro; si se toca la pantalla cerca, salen volando
  const mariposas = [];
  for (let i = 0; i < (opciones.mariposas ?? 4); i++) {
    const el = crear('div', { clase: 'mariposa' });
    const ancho = azar(30, 46);
    el.style.width = ancho + 'px';
    el.innerHTML = `<svg viewBox="0 0 60 50">${ala(color())}</svg>`;
    capa.append(el);
    const m = { el, x: azar(0, innerWidth), y: azar(0, innerHeight), vuelo: null };
    mariposas.push(m);
    volar(m);
  }

  function volar(m, destino, duracion) {
    const x = destino?.x ?? azar(-10, innerWidth - 30);
    const y = destino?.y ?? azar(10, innerHeight - 60);
    const giro = Math.max(-30, Math.min(30, (x - m.x) / 6));
    const medio = { x: (m.x + x) / 2 + azar(-70, 70), y: (m.y + y) / 2 + azar(-90, 40) };
    const t = (px, py) => `translate(${px}px,${py}px) rotate(${giro}deg)`;
    m.vuelo?.cancel();
    m.el.style.transform = t(x, y);
    m.vuelo = m.el.animate([{ transform: t(m.x, m.y) }, { transform: t(medio.x, medio.y) }, { transform: t(x, y) }],
      { duration: duracion || azar(4000, 7500), easing: 'ease-in-out' });
    m.x = x;
    m.y = y;
    m.vuelo.onfinish = () => volar(m);
  }

  document.addEventListener('pointerdown', (e) => {
    for (let i = 0; i < 9; i++) {
      const c = crear('span', { clase: 'chispa' });
      c.style.cssText = `left:${e.clientX - 6}px;top:${e.clientY - 8}px;background:${color()}`;
      capa.append(c);
      const ang = (i / 9) * Math.PI * 2;
      const r = azar(35, 85);
      c.animate([{ opacity: .9, transform: 'translate(0,0) rotate(0)' },
        { opacity: 0, transform: `translate(${Math.cos(ang) * r}px,${Math.sin(ang) * r + 30}px) rotate(${azar(90, 300)}deg)` }],
      { duration: 1100, easing: 'ease-out' }).onfinish = () => c.remove();
    }
    mariposas.forEach((m) => {
      if (Math.hypot(m.x - e.clientX, m.y - e.clientY) < 150) {
        volar(m, { x: e.clientX < innerWidth / 2 ? innerWidth - 50 : 10, y: azar(10, innerHeight / 2) }, 1400);
      }
    });
  });
}
