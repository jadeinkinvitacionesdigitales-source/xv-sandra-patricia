// Padres, padrinos u otras personas importantes.
import { crear } from '../comun.js';
import { parrafos, titulo } from './ayuda.js';

export default function padres(sec) {
  const items = Array.isArray(sec.items) ? sec.items.filter(Boolean) : [];
  if (!items.length && !sec.texto) return null;
  // Opcionales: nombre de la quinceañera (imagen o texto dorado) y día/fecha, después de los padres
  const nombre = sec.nombre_imagen
    ? crear('img', { clase: 'nombre-imagen', src: sec.nombre_imagen, alt: sec.nombre_destacado || '' })
    : sec.nombre_destacado ? crear('p', { clase: 'nombre-destacado' }, sec.nombre_destacado) : null;
  return crear('section', {},
    titulo(sec, 'Con la bendición de'),
    parrafos(sec.texto),
    items.length ? crear('ul', { clase: 'lista' }, items.map((t) => crear('li', {}, t))) : null,
    nombre,
    sec.dia_destacado ? crear('p', { clase: 'dia-destacado' }, sec.dia_destacado) : null,
    sec.fecha_destacada ? crear('p', { clase: 'fecha-destacada' }, sec.fecha_destacada) : null);
}
