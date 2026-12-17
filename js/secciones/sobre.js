// Sobre de apertura: tapa la pantalla al abrir la invitación hasta que tocan.
// Con "video" (ej. un APE-xxx de la biblioteca) reproduce la apertura del sobre y luego se va.
// Con "imagen" (ej. un SOB-xxx) muestra el sobre y se abre con una animación.
// El toque también enciende la música (los celulares la bloquean antes).
import { crear } from '../comun.js';

export default function sobre(sec, ctx) {
  const video = ctx.ruta(sec.video);
  const imagen = ctx.ruta(sec.imagen || sec.poster);
  if ((!video && !imagen) || ctx.vistaPrevia || location.hash) return null;

  const n = ctx.config.nombres || {};
  const medio = video
    ? crear('video', { clase: 'sobre-medio', src: video, poster: imagen || undefined, playsinline: true, muted: true, preload: 'auto' })
    : crear('img', { clase: 'sobre-medio sobre-imagen', src: imagen, alt: '' });
  if (video) medio.muted = true; // el atributo solo no basta en Safari

  const texto = crear('div', { clase: 'sobre-texto' },
    sec.antetitulo ? crear('p', { clase: 'sobre-antetitulo' }, sec.antetitulo) : null,
    sec.mostrar_nombres === false ? null
      : crear('p', { clase: 'sobre-nombres' }, [n.principal, n.secundario].filter(Boolean).map((t) => t.trim().split(/\s+/)[0]).join(` ${n.conector || '&'} `)),
    crear('p', { clase: 'sobre-toca' }, sec.texto || 'Toca para abrir'));

  const capa = crear('button', { clase: 'sobre-capa', type: 'button', 'aria-label': sec.texto || 'Abrir la invitación' }, medio, texto);
  // Color del fondo detrás del sobre (si el video o la imagen no llenan la pantalla)
  if (sec.color_fondo && /^#[0-9a-f]{3,8}$/i.test(sec.color_fondo)) capa.style.background = sec.color_fondo;
  document.body.classList.add('sobre-cerrado');

  let abierto = false;
  const terminar = () => {
    capa.classList.add('sobre-sale');
    document.body.classList.remove('sobre-cerrado');
    const quitar = () => capa.remove();
    capa.addEventListener('transitionend', quitar, { once: true });
    setTimeout(quitar, 1400); // por si el celular no anima
  };

  capa.addEventListener('click', () => {
    if (abierto) return;
    abierto = true;
    texto.classList.add('sobre-texto-sale');
    const musica = document.querySelector('.musica-flotante');
    if (musica && musica.getAttribute('aria-label') === 'Reproducir música') musica.click();
    if (video) {
      medio.play().catch(terminar);
      medio.addEventListener('ended', terminar, { once: true });
      // Si el video es largo o se traba, igual se abre a los pocos segundos
      setTimeout(terminar, Math.max(1500, (Number(sec.duracion_max) || 6) * 1000));
    } else {
      capa.classList.add('sobre-abre');
      setTimeout(terminar, 900);
    }
  });

  // La capa va directo al body para tapar todo; la sección queda vacía en su lugar.
  document.body.append(capa);
  return crear('section', { 'aria-hidden': 'true' });
}
