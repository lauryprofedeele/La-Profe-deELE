// Biblioteca de ilustraciones de Aularys para las categorías de la Biblioteca de clases.
// Dibujos vectoriales propios (SVG), con el estilo de los planetas: contorno del mismo tono más oscuro,
// degradado pastel con luz arriba a la izquierda, brillos blancos y destellos dorados. Fondo transparente,
// lienzo 128×128 y el mismo margen en todas. Cada una pesa 1–3 KB y solo se descarga cuando se muestra.
//
// Uso:  node scripts/ilustraciones.mjs   → escribe public/ilus/*.svg y src/legacy/ilustraciones.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// [claro, base, contorno]
const P = {
  lav: ['#f4eaff', '#c49cf3', '#7b46c2'],
  mor: ['#e6d0ff', '#9d63e6', '#5a2a9c'],
  rosa: ['#ffe0f0', '#f590c8', '#c2438c'],
  amar: ['#fff7c9', '#ffd45e', '#d39516'],
  menta: ['#dcfaee', '#7fdab9', '#2f9675'],
  cel: ['#dff0ff', '#80bcf6', '#3a72c4'],
  melo: ['#ffe7d6', '#ffae7e', '#cc6634'],
  blanco: ['#ffffff', '#f3ecfc', '#9580c0'],
  gris: ['#f1edf7', '#c9bfdb', '#7a6c99'],
};
let usados = new Set();
const f = (n) => (Math.round(n * 100) / 100).toString();
const pinta = (c, w = 3.5) => { usados.add(c); return `fill="url(#g${c})" stroke="${P[c][2]}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`; };
const tr = (t) => (t ? ` transform="${t}"` : '');
// Formas con relleno degradado y contorno
const R = (x, y, w, h, r, c, t) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" ${pinta(c)}${tr(t)}/>`;
const C = (x, y, r, c, w) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" ${pinta(c, w)}/>`;
const E = (x, y, rx, ry, c, t) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" ${pinta(c)}${tr(t)}/>`;
const Pa = (d, c, t) => `<path d="${d}" ${pinta(c)}${tr(t)}/>`;
// Solo relleno (para tapar uniones entre piezas)
const F = (d, c) => { usados.add(c); return `<path d="${d}" fill="url(#g${c})"/>`; };
// Línea de detalle en el tono oscuro de un color (o un color literal)
const L = (d, c, w = 3.5, extra = '') => `<path d="${d}" fill="none" stroke="${P[c] ? P[c][2] : c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
// Brillo blanco
const H = (x, y, rx, ry, rot = -30) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".8" transform="rotate(${rot} ${x} ${y})"/>`;
// Destello dorado de cuatro puntas
const S = (x, y, r = 7) => { const q = r * 0.28; return `<path d="M${f(x)} ${f(y - r)}Q${f(x + q)} ${f(y - q)} ${f(x + r)} ${f(y)}Q${f(x + q)} ${f(y + q)} ${f(x)} ${f(y + r)}Q${f(x - q)} ${f(y + q)} ${f(x - r)} ${f(y)}Q${f(x - q)} ${f(y - q)} ${f(x)} ${f(y - r)}Z" fill="#ffe066" stroke="#e2a91c" stroke-width="1.6" stroke-linejoin="round"/>`; };
// Texto con el estilo de las piezas (redondeado y grueso)
const T = (x, y, t, s, c, extra = '') => { usados.add(c); return `<text x="${x}" y="${y}" font-family="'Arial Rounded MT Bold','Nunito','Varela Round',Arial,sans-serif" font-weight="900" font-size="${s}" text-anchor="middle" fill="url(#g${c})" stroke="${P[c][2]}" stroke-width="2.6" paint-order="stroke" stroke-linejoin="round"${extra}>${t}</text>`; };
const g = (t, ...h) => `<g transform="${t}">${h.join('')}</g>`;
// Polígono regular / estrella
const poli = (cx, cy, r, n, rot = -90) => Array.from({ length: n }, (_, i) => { const a = (rot + (360 / n) * i) * Math.PI / 180; return `${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`; }).join('L');
const estrella = (cx, cy, r1, r2, n = 5) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, a = (-90 + (180 / n) * i) * Math.PI / 180; return `${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`; }).join('L') + 'Z';
const cuna = (cx, cy, r, a0, a1) => { const p = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${cx} ${cy}L${f(x0)} ${f(y0)}A${r} ${r} 0 0 1 ${f(x1)} ${f(y1)}Z`; };

// ---------------- Colección ----------------
const TEMAS = [
  // Planetas propios de Aularys: los «Predeterminados» de las cuentas nuevas (los planetas de la app original
  // son imágenes personales de La Profe Laury y solo se ven en su cuenta; ver legacy/identidad.ts).
  ['planetas', 'Planetas', {
    lila: ['Planeta lila', () => [C(62, 66, 46, 'lav'), C(44, 50, 9, 'mor', 3), C(76, 84, 12, 'mor', 3), C(84, 50, 6, 'mor', 3), C(46, 90, 5, 'mor', 3), C(62, 68, 4.5, 'mor', 2.5),
      H(40, 36, 10, 5), S(108, 20, 9), S(118, 38, 5), S(16, 108, 6)]],
    rosa: ['Planeta rosa', () => [C(64, 60, 44, 'rosa'), L('M24 44Q48 36 64 46Q84 58 106 46M22 66Q46 58 66 70Q86 80 108 70M30 90Q50 84 70 92Q86 98 98 92', '#ffd0e8', 6),
      Pa('M10 98Q10 86 22 86Q26 76 38 80Q48 74 54 86Q64 86 64 96Q64 104 54 104H18Q10 104 10 98Z', 'blanco'), Pa('M76 42Q76 34 84 34Q88 26 98 30Q108 28 110 38Q118 40 116 48Q114 52 108 52H82Q76 50 76 42Z', 'blanco'),
      H(42, 34, 10, 5), S(110, 16, 9), S(18, 30, 6)]],
    galaxia: ['Galaxia', () => [C(64, 64, 46, 'cel'), L('M64 64Q76 56 70 46Q60 36 46 46Q34 58 44 74Q56 90 78 84Q98 76 96 54', '#e6d0ff', 6), L('M64 64Q76 56 70 46Q60 36 46 46Q34 58 44 74Q56 90 78 84Q98 76 96 54', 'mor', 2),
      C(64, 64, 5, 'blanco', 2), S(36, 96, 4), S(92, 34, 4), H(42, 38, 10, 5), S(110, 18, 9), S(16, 112, 6)]],
    tierra: ['Tierra', () => [C(64, 66, 44, 'cel'), Pa('M34 44Q48 34 60 42Q62 56 48 60Q42 72 30 66Q26 54 34 44Z', 'menta'), Pa('M70 70Q86 62 96 74Q96 92 80 100Q70 94 72 84Q66 78 70 70Z', 'menta'), Pa('M72 34Q84 30 92 40Q84 46 74 42Z', 'menta'),
      Pa('M18 86Q18 78 26 78Q30 72 38 76Q44 74 46 82Q52 84 50 90H22Q18 90 18 86Z', 'lav'), H(44, 40, 9, 5), S(110, 18, 9), S(114, 100, 6)]],
    anillo: ['Planeta con anillo', () => [
      '<path d="M18 80Q4 92 24 96Q58 100 104 76Q128 62 112 56" fill="none" stroke="#d39516" stroke-width="10" stroke-linecap="round"/><path d="M18 80Q4 92 24 96Q58 100 104 76Q128 62 112 56" fill="none" stroke="#ffe27a" stroke-width="5" stroke-linecap="round"/>',
      C(64, 62, 38, 'mor'), L('M30 54Q48 48 64 54Q82 60 98 52M28 70Q50 64 66 72Q84 78 100 70', '#c9a6f5', 4),
      '<path d="M26 64Q16 74 30 76Q66 78 104 60Q116 54 104 50" fill="none" stroke="#d39516" stroke-width="10" stroke-linecap="round"/><path d="M26 64Q16 74 30 76Q66 78 104 60Q116 54 104 50" fill="none" stroke="#ffe27a" stroke-width="5" stroke-linecap="round"/>',
      H(48, 36, 9, 4.5), S(110, 18, 9), S(16, 24, 6)]],
    estrella: ['Planeta estrella', () => [C(62, 64, 44, 'melo'), C(44, 48, 8, 'rosa', 3), C(80, 84, 10, 'rosa', 3), C(50, 86, 5, 'rosa', 3),
      '<path d="M8 84Q30 112 82 98Q122 86 118 60" fill="none" stroke="#d39516" stroke-width="7" stroke-linecap="round"/><path d="M8 84Q30 112 82 98Q122 86 118 60" fill="none" stroke="#ffe27a" stroke-width="3" stroke-linecap="round"/>',
      Pa(estrella(98, 92, 14, 6), 'amar'), Pa(estrella(16, 82, 9, 4), 'amar'), H(42, 40, 10, 5), S(110, 16, 8)]],
  }],
  ['musica', 'Música', {
    nota: ['Notas musicales', () => [
      Pa('M50 40L102 26L102 40L50 54Z', 'mor'), R(46, 44, 9, 52, 4, 'mor'), R(98, 30, 9, 52, 4, 'mor'),
      E(41, 96, 16, 12, 'mor', 'rotate(-22 41 96)'), E(93, 83, 16, 12, 'mor', 'rotate(-22 93 83)'),
      H(36, 92, 6, 3.5), H(88, 79, 6, 3.5), H(60, 41, 7, 2.5, -15), S(24, 30, 8), S(112, 104, 6)]],
    partitura: ['Partitura', () => [
      R(20, 18, 88, 94, 12, 'blanco', 'rotate(-6 64 64)'),
      g('rotate(-6 64 64)', ...[38, 50, 62, 74, 86].map((y) => L(`M32 ${y}H96`, 'lav', 2.4)),
        C(52, 74, 6, 'mor', 2.6), L('M57 74V46', 'mor', 3), C(76, 62, 6, 'rosa', 2.6), L('M81 62V34', 'rosa', 3), L('M81 34Q88 38 88 46', 'rosa', 3)),
      S(104, 22, 8), S(20, 104, 6)]],
    piano: ['Piano', () => [
      R(12, 34, 104, 64, 14, 'rosa'), R(20, 56, 88, 34, 6, 'blanco'),
      ...[31, 42, 53, 64, 75, 86, 97].map((x) => L(`M${x} 58V88`, 'blanco', 2.2)),
      ...[36.5, 47.5, 69.5, 80.5, 91.5].map((x) => R(x - 3.5, 56, 7, 19, 2, 'mor')),
      H(30, 42, 9, 3.5, -8), S(110, 26, 8), S(18, 104, 6)]],
    guitarra: ['Guitarra', () => [g('rotate(-35 64 64)',
      Pa('M64 40C82 40 88 52 84 64C82 70 94 74 94 92C94 110 81 120 64 120C47 120 34 110 34 92C34 74 46 70 44 64C40 52 46 40 64 40Z', 'amar'),
      C(64, 80, 8, 'melo', 3), R(58, -2, 12, 74, 4, 'melo'), R(54, -8, 20, 18, 6, 'rosa'), R(52, 98, 24, 6, 3, 'melo'),
      L('M61 6V101M67 6V101', '#7a4a1c', 1.2),
      H(50, 52, 6, 3, -40), H(46, 86, 7, 3.5, -40)), S(108, 92, 8), S(22, 22, 6)]],
    microfono: ['Micrófono', () => [
      L('M36 60Q36 88 64 88Q92 88 92 60', 'lav', 5), R(58, 86, 12, 20, 4, 'lav'), R(40, 102, 48, 12, 6, 'lav'),
      R(44, 12, 40, 56, 20, 'rosa'), L('M46 34H82M46 46H82', 'rosa', 2.4), R(42, 54, 44, 10, 5, 'mor'),
      H(54, 24, 6, 4), S(104, 24, 8), S(22, 92, 6)]],
    violin: ['Violín', () => [g('rotate(25 64 64)',
      R(60, 2, 8, 34, 3, 'melo'), C(64, 4, 7, 'melo', 3),
      Pa('M64 30C84 30 90 42 84 56C80 64 92 70 92 86C92 104 78 116 64 116C50 116 36 104 36 86C36 70 48 64 44 56C38 42 44 30 64 30Z', 'melo'),
      L('M54 70Q50 78 54 86M74 70Q78 78 74 86', 'melo', 2.6), R(54, 92, 20, 5, 2.5, 'mor'), L('M62 30V94M66 30V94', '#8a4a20', 1.1),
      H(50, 46, 6, 3.5, -50), H(46, 94, 7, 4, -50)),
      R(12, 58, 108, 6, 3, 'amar', 'rotate(-40 64 64)'), S(110, 22, 8), S(20, 106, 6)]],
    audifonos: ['Audífonos', () => [
      L('M28 76V60A36 36 0 0 1 100 60V76', 'mor', 13), L('M28 76V60A36 36 0 0 1 100 60V76', '#c49cf3', 6.5),
      R(16, 64, 26, 42, 12, 'rosa'), R(86, 64, 26, 42, 12, 'rosa'), R(34, 70, 10, 30, 5, 'lav'), R(84, 70, 10, 30, 5, 'lav'),
      H(24, 74, 4, 7, 0), H(94, 74, 4, 7, 0), S(64, 18, 8), S(108, 26, 5)]],
  }],
  ['matematicas', 'Matemáticas', {
    numeros: ['Números', () => [
      R(10, 52, 38, 38, 10, 'amar', 'rotate(-8 29 71)'), R(45, 34, 38, 38, 10, 'rosa'), R(80, 52, 38, 38, 10, 'cel', 'rotate(8 99 71)'),
      T(29, 84, '1', 30, 'blanco', ' transform="rotate(-8 29 71)"'), T(64, 64, '2', 30, 'blanco'), T(99, 84, '3', 30, 'blanco', ' transform="rotate(8 99 71)"'),
      H(20, 60, 5, 2.5), H(55, 42, 5, 2.5), S(110, 30, 8), S(20, 104, 6)]],
    calculadora: ['Calculadora', () => [
      R(28, 10, 72, 108, 16, 'lav'), R(38, 20, 52, 24, 7, 'menta'), T(64, 39, '123', 15, 'blanco'),
      ...[0, 1, 2].flatMap((cx) => [0, 1, 2].map((cy) => R(38 + cx * 18, 52 + cy * 18, 14, 13, 5, ['rosa', 'blanco', 'amar'][(cx + cy) % 3]))),
      R(38, 106 - 2, 50, 9, 4.5, 'mor'), H(40, 16, 7, 2.5, -10), S(110, 22, 8), S(16, 100, 6)]],
    regla: ['Regla', () => [g('rotate(-35 64 64)', R(8, 48, 112, 32, 7, 'amar'),
      ...Array.from({ length: 11 }, (_, i) => L(`M${18 + i * 9.2} 50V${i % 2 ? 58 : 64}`, 'amar', 2.4)), H(28, 72, 10, 2.5, 0)), S(26, 28, 8), S(104, 104, 6)]],
    compas: ['Compás', () => [
      Pa('M60 30L30 108L37 110L66 34Z', 'cel'), Pa('M68 30L98 108L91 110L62 34Z', 'cel'),
      Pa('M30 108L33 118L37 110Z', 'gris'), Pa('M91 110L95 120L98 108Z', 'mor'),
      R(58, 6, 12, 18, 5, 'lav'), C(64, 30, 10, 'amar'), C(64, 30, 3.5, 'melo', 2), L('M44 76Q64 84 84 76', 'cel', 3), H(60, 26, 3, 2), S(106, 32, 8), S(20, 40, 6)]],
    figuras: ['Figuras geométricas', () => [
      Pa('M40 18L70 70L10 70Z', 'rosa'), C(88, 46, 24, 'cel'), R(38, 74, 42, 42, 9, 'amar', 'rotate(10 59 95)'),
      H(36, 40, 5, 3), H(80, 36, 7, 4), H(50, 84, 6, 3, -20), S(108, 100, 8), S(108, 14, 5)]],
    abaco: ['Ábaco', () => [
      R(14, 14, 100, 100, 14, 'melo'), R(24, 24, 80, 80, 6, 'blanco'),
      ...[40, 64, 88].map((y) => L(`M24 ${y}H104`, 'melo', 3)),
      ...[['rosa', 34], ['rosa', 46], ['amar', 72], ['amar', 84], ['amar', 96]].map(([c, x]) => C(x, 40, 7, c, 3)),
      ...[['cel', 34], ['cel', 46], ['cel', 58], ['menta', 90]].map(([c, x]) => C(x, 64, 7, c, 3)),
      ...[['mor', 34], ['lav', 70], ['lav', 82], ['lav', 94]].map(([c, x]) => C(x, 88, 7, c, 3)),
      H(26, 20, 8, 2.5, 0), S(116, 12, 7)]],
    operaciones: ['Operaciones', () => [
      R(12, 12, 48, 48, 12, 'rosa'), R(68, 12, 48, 48, 12, 'cel'), R(12, 68, 48, 48, 12, 'amar'), R(68, 68, 48, 48, 12, 'menta'),
      L('M36 24V48M24 36H48', '#ffffff', 6.5), L('M80 36H104', '#ffffff', 6.5), L('M27 83L45 101M45 83L27 101', '#ffffff', 6.5), L('M80 86H104M80 98H104', '#ffffff', 6.5),
      H(22, 20, 5, 2.5), H(78, 20, 5, 2.5), H(22, 76, 5, 2.5), H(78, 76, 5, 2.5)]],
  }],
  ['idiomas', 'Idiomas', {
    libros: ['Libros', () => [
      R(18, 82, 92, 22, 7, 'mor'), R(24, 86, 80, 6, 3, 'blanco'), R(26, 58, 82, 22, 7, 'rosa'), R(30, 62, 70, 6, 3, 'blanco'),
      R(20, 34, 86, 22, 7, 'cel', 'rotate(-4 63 45)'), R(26, 38, 74, 6, 3, 'blanco', 'rotate(-4 63 45)'),
      H(30, 96, 8, 2.5, 0), H(38, 72, 8, 2.5, 0), S(104, 20, 8), S(16, 22, 6)]],
    letras: ['Letras', () => [T(48, 96, 'A', 78, 'mor'), T(92, 100, 'a', 60, 'rosa'), S(108, 26, 8), S(20, 24, 6), S(116, 60, 5)]],
    globo: ['Mundo de idiomas', () => [
      C(56, 72, 38, 'cel'), Pa('M34 50Q44 40 56 46Q58 58 46 62Q40 72 30 66Q26 56 34 50Z', 'menta'), Pa('M64 76Q76 70 84 80Q84 96 70 104Q62 98 64 88Q58 82 64 76Z', 'menta'),
      Pa('M76 10H118Q124 10 124 16V36Q124 42 118 42H96L86 52L88 42H76Q70 42 70 36V16Q70 10 76 10Z', 'rosa'), T(97, 32, 'Hola', 14, 'blanco'),
      H(40, 52, 8, 4), S(18, 26, 7), S(110, 104, 6)]],
    bocadillos: ['Conversación', () => [
      Pa('M14 22Q14 12 24 12H72Q82 12 82 22V54Q82 64 72 64H40L26 78L28 64H24Q14 64 14 54Z', 'lav'),
      Pa('M46 54Q46 44 56 44H104Q114 44 114 54V86Q114 96 104 96H96L98 110L84 96H56Q46 96 46 86Z', 'rosa'),
      ...[66, 80, 94].map((x) => C(x, 70, 4.5, 'blanco', 2.4)), H(26, 20, 7, 3, -10), S(110, 22, 8)]],
    diccionario: ['Diccionario', () => [
      R(26, 12, 74, 104, 10, 'mor'), R(92, 18, 12, 94, 4, 'blanco'), R(36, 30, 50, 30, 8, 'lav'), T(61, 52, 'A-Z', 18, 'blanco'),
      Pa('M70 112V124L76 118L82 124V112Z', 'rosa'), H(36, 22, 8, 3, -10), S(112, 14, 8), S(16, 100, 6)]],
    alfabeto: ['Alfabeto', () => {
      const cubo = (x, y, c, l) => [Pa(`M${x} ${y + 8}L${x + 8} ${y}H${x + 40}L${x + 32} ${y + 8}Z`, c), Pa(`M${x + 32} ${y + 8}L${x + 40} ${y}V${y + 32}L${x + 32} ${y + 40}Z`, c), R(x, y + 8, 32, 32, 6, c), T(x + 16, y + 34, l, 24, 'blanco')];
      return [...cubo(12, 72, 'rosa', 'A'), ...cubo(52, 72, 'amar', 'B'), ...cubo(32, 30, 'cel', 'C'), S(98, 30, 8), S(112, 58, 5)];
    }],
    traduccion: ['Traducción', () => [
      R(10, 18, 54, 62, 12, 'cel', 'rotate(-8 37 49)'), T(37, 66, 'A', 40, 'blanco', ' transform="rotate(-8 37 49)"'),
      R(64, 48, 54, 62, 12, 'rosa', 'rotate(8 91 79)'), T(91, 96, 'Ñ', 40, 'blanco', ' transform="rotate(8 91 79)"'),
      L('M44 96Q56 108 70 104', 'mor', 4), L('M64 98L70 104L64 110', 'mor', 4), L('M84 32Q72 20 58 24', 'mor', 4), L('M64 18L58 24L64 30', 'mor', 4),
      H(22, 28, 6, 3), S(110, 22, 7)]],
  }],
  ['arte', 'Arte y dibujo', {
    paleta: ['Paleta', () => [
      Pa('M64 14C96 14 118 34 118 60C118 80 102 84 92 80C82 76 74 82 78 92C82 104 72 114 58 114C30 114 10 92 10 64C10 36 34 14 64 14Z', 'amar'),
      E(50, 90, 9, 7, 'blanco'), C(40, 46, 9, 'rosa', 3), C(64, 34, 9, 'cel', 3), C(90, 42, 9, 'menta', 3), C(30, 70, 9, 'mor', 3),
      H(36, 43, 3, 2), H(60, 31, 3, 2), H(86, 39, 3, 2), S(110, 108, 8)]],
    pinceles: ['Pinceles', () => [
      g('rotate(35 64 64)', R(58, 46, 12, 70, 6, 'rosa'), R(56, 34, 16, 16, 3, 'gris'), Pa('M56 34C56 20 64 6 64 6C64 6 72 20 72 34Z', 'mor')),
      g('rotate(-35 64 64)', R(58, 46, 12, 70, 6, 'cel'), R(56, 34, 16, 16, 3, 'gris'), Pa('M56 34C56 20 64 6 64 6C64 6 72 20 72 34Z', 'amar')),
      S(64, 16, 8), S(20, 100, 6)]],
    lapices: ['Lápices de colores', () => [['rosa', -24], ['amar', 0], ['cel', 24]].map(([c, r]) => g(`rotate(${r} 64 112)`,
      R(55, 40, 18, 66, 5, c), Pa('M55 42L64 14L73 42Z', 'melo'), Pa('M60.5 26L64 14L67.5 26Z', c), H(60, 60, 2, 10, 0))).concat([S(110, 24, 8), S(18, 24, 6)])],
    lienzo: ['Lienzo', () => [
      L('M40 118L54 30M88 118L74 30M64 112V30', 'melo', 6), L('M40 118L54 30M88 118L74 30M64 112V30', '#ffc59c', 2.5),
      R(24, 14, 80, 66, 8, 'blanco'), C(82, 32, 9, 'amar', 3), Pa('M30 74Q48 46 64 62Q78 50 98 74Z', 'menta'), R(36, 78, 56, 8, 4, 'melo'),
      H(34, 22, 7, 2.5, -10), S(116, 28, 7)]],
    camara: ['Cámara', () => [
      R(28, 22, 30, 16, 6, 'lav'), R(12, 32, 104, 76, 16, 'rosa'), C(64, 70, 26, 'blanco'), C(64, 70, 17, 'cel'), C(64, 70, 7, 'mor', 3),
      R(92, 42, 14, 9, 4, 'amar'), H(26, 42, 10, 3.5, -10), H(57, 63, 5, 3), S(110, 18, 8)]],
    rueda: ['Rueda de color', () => [
      ...['rosa', 'melo', 'amar', 'menta', 'cel', 'mor'].map((c, i) => Pa(cuna(64, 64, 50, -90 + i * 60, -30 + i * 60), c)),
      C(64, 64, 16, 'blanco'), H(42, 34, 9, 4), S(112, 16, 8), S(16, 112, 6)]],
  }],
  ['ciencias', 'Ciencias', {
    microscopio: ['Microscopio', () => [
      R(22, 104, 84, 14, 7, 'lav'), Pa('M78 104V60Q78 40 62 34', 'mor'), L('M78 104V60Q78 40 62 34', 'mor', 12), L('M78 104V60Q78 40 62 34', '#9d63e6', 6),
      R(30, 74, 50, 9, 4, 'gris'), g('rotate(-30 54 40)', R(44, 6, 20, 58, 8, 'rosa'), R(42, 58, 24, 10, 4, 'mor')),
      C(54, 92, 5, 'amar', 2.5), H(36, 108, 7, 2.5, 0), S(106, 22, 8), S(16, 40, 6)]],
    atomo: ['Átomo', () => [
      ...[0, 60, 120].map((r) => `<ellipse cx="64" cy="64" rx="52" ry="19" fill="none" stroke="#7b46c2" stroke-width="7" transform="rotate(${r} 64 64)"/><ellipse cx="64" cy="64" rx="52" ry="19" fill="none" stroke="#c49cf3" stroke-width="3" transform="rotate(${r} 64 64)"/>`),
      C(64, 64, 13, 'rosa'), C(116, 64, 6, 'amar', 2.6), C(38, 19, 6, 'cel', 2.6), C(38, 109, 6, 'menta', 2.6), H(60, 60, 4, 2.5), S(110, 20, 8)]],
    matraz: ['Matraz', () => [
      Pa('M52 12H76V44L106 100Q110 114 96 114H32Q18 114 22 100L52 44Z', 'blanco'),
      Pa('M38 74H90L104 100Q107 110 96 110H32Q21 110 24 100Z', 'menta'), R(48, 8, 32, 10, 5, 'lav'),
      C(56, 92, 5, 'blanco', 2.2), C(74, 84, 3.5, 'blanco', 2), C(66, 60, 4, 'menta', 2), C(74, 48, 3, 'menta', 1.8),
      H(42, 88, 3, 8, 25), S(106, 26, 8), S(18, 36, 6)]],
    moleculas: ['Moléculas', () => [
      L('M40 44L70 64L98 40M70 64L60 98M60 98L28 100', 'lav', 7), L('M40 44L70 64L98 40M70 64L60 98M60 98L28 100', '#f4eaff', 2.5),
      C(70, 64, 16, 'mor'), C(40, 44, 12, 'rosa'), C(98, 40, 13, 'cel'), C(60, 98, 12, 'menta'), C(28, 100, 9, 'amar'),
      H(65, 58, 5, 3), H(36, 40, 4, 2.5), H(94, 35, 4, 2.5), H(56, 94, 4, 2.5), S(104, 98, 8), S(20, 20, 6)]],
    telescopio: ['Telescopio', () => [
      L('M64 70L36 118M64 70L92 118M64 70V118', 'melo', 6), L('M64 70L36 118M64 70L92 118M64 70V118', '#ffc59c', 2.5),
      g('rotate(-28 64 60)', R(20, 46, 82, 26, 13, 'cel'), R(96, 42, 20, 34, 9, 'mor'), R(10, 52, 14, 14, 5, 'lav'), R(48, 44, 10, 30, 4, 'amar')),
      C(64, 70, 6, 'gris', 2.6), H(40, 52, 10, 3, -28), S(110, 108, 7), S(104, 16, 6), S(24, 22, 5)]],
    laboratorio: ['Laboratorio', () => [
      ...[['rosa', 30, 60], ['menta', 56, 44], ['cel', 82, 70]].flatMap(([c, x, y]) => [
        Pa(`M${x} 18H${x + 16}V96Q${x + 16} 106 ${x + 8} 106Q${x} 106 ${x} 96Z`, 'blanco'),
        Pa(`M${x + 2} ${y}H${x + 14}V96Q${x + 14} 104 ${x + 8} 104Q${x + 2} 104 ${x + 2} 96Z`, c), H(x + 5, 30, 1.6, 7, 0)]),
      R(16, 68, 96, 12, 5, 'melo'), R(20, 100, 88, 12, 6, 'melo'), S(112, 24, 8)]],
    planta: ['Biología', () => [
      Pa('M64 70Q60 40 64 26', 'menta'), L('M64 74V40', 'menta', 5), Pa('M64 50Q38 52 30 28Q56 24 64 50Z', 'menta'), Pa('M64 42Q86 46 98 22Q72 16 64 42Z', 'menta'),
      Pa('M32 70H96L88 114Q87 118 82 118H46Q41 118 40 114Z', 'melo'), R(28, 64, 72, 14, 7, 'melo'),
      H(42, 34, 6, 2.5, 20), H(84, 28, 6, 2.5, -20), H(38, 70, 8, 2.5, 0), S(108, 84, 8), S(20, 90, 6)]],
  }],
  ['lectura', 'Lectura y escritura', {
    libro: ['Libro abierto', () => [
      Pa('M64 34Q44 22 12 28V100Q44 94 64 106Z', 'blanco'), Pa('M64 34Q84 22 116 28V100Q84 94 64 106Z', 'blanco'),
      Pa('M12 100Q44 94 64 106Q84 94 116 100V108Q84 102 64 114Q44 102 12 108Z', 'mor'),
      ...[44, 56, 68, 80].map((y) => L(`M24 ${y}Q40 ${y - 4} 54 ${y + 2}M74 ${y + 2}Q88 ${y - 4} 104 ${y}`, 'lav', 2.4)),
      S(64, 16, 8), S(110, 14, 5)]],
    cuaderno: ['Cuaderno', () => [
      R(26, 10, 82, 108, 12, 'cel'), R(48, 30, 44, 22, 6, 'blanco'), L('M56 38H84M56 45H76', 'lav', 2.4),
      ...[24, 42, 60, 78, 96].map((y) => `<path d="M18 ${y}Q12 ${y + 5} 18 ${y + 10}H34" fill="none" stroke="#7a6c99" stroke-width="4" stroke-linecap="round"/>`),
      H(44, 18, 9, 3, -5), S(112, 104, 8), S(116, 20, 5)]],
    pluma: ['Pluma', () => [
      Pa('M100 12Q120 40 96 70Q78 92 50 98L44 92Q42 62 62 40Q78 22 100 12Z', 'rosa'), L('M100 12Q76 54 44 92', 'rosa', 2.6),
      L('M86 36L74 34M80 52L66 50M70 68L56 66', 'rosa', 2.2), Pa('M50 98L44 92L22 116L26 120Z', 'mor'), C(26, 116, 3, 'mor', 2),
      H(88, 30, 4, 10, 40), S(24, 28, 8), S(110, 104, 6)]],
    pergamino: ['Pergamino', () => [
      R(26, 24, 76, 80, 6, 'amar'), R(18, 14, 92, 16, 8, 'melo'), R(18, 98, 92, 16, 8, 'melo'),
      ...[44, 56, 68, 80].map((y) => L(`M38 ${y}H${y === 80 ? 72 : 90}`, 'amar', 3)),
      H(28, 18, 9, 2.5, 0), S(112, 60, 8), S(14, 62, 5)]],
    letras: ['Fichas de letras', () => [['L', 12, 'rosa', -8], ['E', 46, 'amar', 0], ['O', 80, 'cel', 8]].flatMap(([l, x, c, r]) => [
      R(x, 44, 36, 40, 8, c, `rotate(${r} ${x + 18} 64)`), T(x + 18, 76, l, 26, 'blanco', ` transform="rotate(${r} ${x + 18} 64)"`), H(x + 9, 52, 4, 2, r - 20)]).concat([S(64, 22, 8), S(110, 104, 6)])],
    gafas: ['Gafas de lectura', () => [
      L('M14 60Q10 50 18 44M114 60Q118 50 110 44', 'mor', 4.5),
      C(38, 70, 24, 'cel'), C(90, 70, 24, 'cel'), L('M58 64Q64 58 70 64', 'mor', 5), L('M14 62H18M110 62H114', 'mor', 4.5),
      `<circle cx="38" cy="70" r="24" fill="none" stroke="#5a2a9c" stroke-width="6"/><circle cx="90" cy="70" r="24" fill="none" stroke="#5a2a9c" stroke-width="6"/>`,
      H(30, 62, 7, 4), H(82, 62, 7, 4), S(64, 26, 8), S(112, 104, 6)]],
  }],
  ['tecnologia', 'Tecnología', {
    computador: ['Computador', () => [
      R(52, 88, 24, 18, 4, 'lav'), R(30, 104, 68, 10, 5, 'lav'), R(10, 16, 108, 76, 12, 'mor'), R(19, 25, 90, 56, 6, 'cel'),
      L('M30 40H62M30 52H84M30 64H52', '#ffffff', 4.5), C(96, 66, 6, 'amar', 2.4), H(26, 30, 6, 2.5, -10), S(116, 12, 7)]],
    robot: ['Robot', () => [
      L('M64 22V8', 'lav', 4), C(64, 8, 6, 'rosa', 2.6), R(26, 22, 76, 54, 18, 'lav'), R(36, 34, 56, 28, 12, 'blanco'),
      C(52, 48, 6, 'cel', 2.6), C(76, 48, 6, 'cel', 2.6), L('M56 70Q64 74 72 70', 'lav', 2.6),
      R(16, 40, 10, 20, 5, 'rosa'), R(102, 40, 10, 20, 5, 'rosa'), R(34, 80, 60, 38, 12, 'mor'), C(64, 99, 8, 'amar', 2.6),
      H(38, 30, 8, 3, -10), S(114, 92, 7), S(14, 96, 6)]],
    teclado: ['Teclado', () => [
      R(8, 36, 112, 60, 12, 'lav'),
      ...[0, 1, 2].flatMap((fy) => Array.from({ length: 8 }, (_, i) => R(17 + i * 12.4 + (fy === 1 ? 3 : 0), 45 + fy * 14, 9, 10, 3, fy === 1 && i === 7 ? 'rosa' : 'blanco'))).slice(0, 23),
      R(34, 80, 60, 8, 4, 'blanco'), H(18, 42, 9, 2.5, 0), S(110, 22, 8), S(20, 110, 6)]],
    programacion: ['Programación', () => [
      R(10, 18, 108, 92, 14, 'mor'), R(10, 18, 108, 20, 10, 'lav'), C(24, 28, 4, 'rosa', 2), C(36, 28, 4, 'amar', 2), C(48, 28, 4, 'menta', 2),
      L('M44 60L30 74L44 88M84 60L98 74L84 88', '#ffffff', 6), L('M70 56L58 92', '#ffd45e', 6), S(112, 110, 7), S(116, 10, 5)]],
    circuitos: ['Circuitos', () => [
      ...[38, 54, 74, 90].flatMap((v) => [L(`M${v} 36V14M${v} 92V114M36 ${v}H14M92 ${v}H114`, 'menta', 3.5)]),
      ...[[38, 14], [74, 14], [54, 114], [90, 114], [14, 54], [14, 90], [114, 38], [114, 74]].map(([x, y]) => C(x, y, 4.5, 'amar', 2.4)),
      R(34, 34, 60, 60, 12, 'mor'), R(46, 46, 36, 36, 6, 'lav'), H(44, 42, 7, 2.5, -10), S(112, 14, 6)]],
    tableta: ['Tableta', () => [
      R(24, 10, 80, 108, 14, 'mor'), R(32, 20, 64, 80, 6, 'cel'), C(64, 109, 4, 'lav', 2),
      R(40, 30, 22, 22, 6, 'rosa'), R(66, 30, 22, 22, 6, 'amar'), R(40, 58, 22, 22, 6, 'menta'), R(66, 58, 22, 22, 6, 'lav'),
      H(36, 16, 8, 2.5, -8), S(114, 26, 8), S(14, 100, 6)]],
  }],
  ['historia', 'Historia y geografía', {
    globo: ['Globo terráqueo', () => [
      R(40, 108, 48, 10, 5, 'melo'), R(60, 96, 8, 14, 3, 'melo'), L('M30 30A46 46 0 0 0 90 104', 'amar', 6),
      C(64, 58, 38, 'cel'), Pa('M42 36Q54 28 64 36Q66 48 54 52Q48 62 38 56Q34 46 42 36Z', 'menta'), Pa('M72 60Q86 54 94 64Q94 80 80 88Q72 82 74 74Q68 68 72 60Z', 'menta'),
      H(48, 38, 8, 4), S(108, 20, 8), S(16, 92, 6)]],
    mapa: ['Mapa', () => [
      Pa('M12 26L44 16V102L12 112Z', 'menta'), Pa('M44 16L84 26V112L44 102Z', 'amar'), Pa('M84 26L116 16V102L84 112Z', 'menta'),
      L('M24 86Q40 60 60 70Q78 80 92 50', 'rosa', 3, ' stroke-dasharray="1 7"'),
      Pa('M98 30Q98 20 106 20Q114 20 114 30Q114 38 106 48Q98 38 98 30Z', 'rosa'), C(106, 30, 3, 'blanco', 2), S(26, 40, 7)]],
    brujula: ['Brújula', () => [
      C(64, 66, 48, 'amar'), C(64, 66, 38, 'blanco'), R(56, 8, 16, 14, 6, 'amar'),
      Pa('M64 34L72 66L64 70L56 66Z', 'rosa'), Pa('M64 98L56 66L64 62L72 66Z', 'cel'), C(64, 66, 5, 'mor', 2.4),
      L('M64 30V34M64 98V102M28 66H32M96 66H100', 'gris', 3), H(44, 40, 8, 4), S(110, 18, 7)]],
    piramides: ['Pirámides', () => [
      C(96, 30, 14, 'amar'), Pa('M8 108L46 40L84 108Z', 'melo'), Pa('M46 40L58 108H84Z', 'melo'),
      Pa('M60 108L88 58L116 108Z', 'amar'), L('M88 58L96 108', 'amar', 3), R(4, 104, 120, 12, 6, 'amar'),
      H(36, 62, 3, 9, 30), S(20, 24, 7), S(116, 54, 5)]],
    templo: ['Templo clásico', () => [
      Pa('M10 42L64 12L118 42Z', 'lav'), R(14, 40, 100, 12, 4, 'lav'),
      ...[22, 46, 70, 94].map((x) => R(x, 52, 12, 46, 3, 'blanco')), R(10, 96, 108, 10, 4, 'lav'), R(4, 104, 120, 12, 5, 'lav'),
      C(64, 30, 5, 'amar', 2.4), H(26, 44, 7, 2, 0), S(116, 14, 7)]],
    reloj: ['Reloj de arena', () => [
      R(26, 10, 76, 12, 6, 'melo'), R(26, 106, 76, 12, 6, 'melo'),
      Pa('M36 22H92Q92 50 70 64Q92 78 92 106H36Q36 78 58 64Q36 50 36 22Z', 'blanco'),
      Pa('M44 32H84Q80 48 66 58H62Q48 48 44 32Z', 'amar'), Pa('M64 70Q60 84 48 100H80Q68 84 64 70Z', 'amar'), L('M64 60V96', 'amar', 2),
      H(42, 40, 2.5, 8, 15), S(112, 40, 8), S(16, 84, 6)]],
  }],
  ['deportes', 'Deportes y movimiento', {
    futbol: ['Fútbol', () => [
      C(64, 64, 48, 'blanco'),
      '<clipPath id="cb"><circle cx="64" cy="64" r="46"/></clipPath><g clip-path="url(#cb)">',
      ...[0, 72, 144, 216, 288].map((a) => g(`rotate(${a} 64 64)`, L('M64 48V30', 'mor', 3), Pa(`M${poli(64, 14, 14, 5, 90)}Z`, 'mor'))), '</g>',
      Pa(`M${poli(64, 64, 16, 5)}Z`, 'mor'), `<circle cx="64" cy="64" r="48" fill="none" stroke="${P.blanco[2]}" stroke-width="3.5"/>`,
      H(44, 40, 9, 5), S(112, 16, 8), S(16, 110, 6)]],
    baloncesto: ['Baloncesto', () => [
      C(64, 64, 48, 'melo'), L('M16 64H112M64 16V112M30 30Q50 64 30 98M98 30Q78 64 98 98', 'melo', 3.5), H(44, 40, 9, 5), S(112, 16, 8)]],
    medalla: ['Medalla', () => [
      Pa('M34 8H58L72 56H52Z', 'cel'), Pa('M94 8H70L56 56H76Z', 'rosa'), C(64, 80, 34, 'amar'), C(64, 80, 24, 'amar', 2.6),
      Pa(estrella(64, 81, 15, 6.5), 'blanco'), H(48, 66, 6, 3.5), S(108, 104, 7), S(18, 98, 6)]],
    zapatilla: ['Zapatilla', () => [
      Pa('M14 88Q12 58 22 40Q40 42 50 54L86 66Q116 72 116 92V96Q116 100 110 100H20Q14 100 14 94Z', 'rosa'),
      R(10, 92, 110, 16, 8, 'blanco'), Pa('M22 40Q40 42 50 54L46 76Q30 70 20 74Z', 'lav'),
      L('M54 58L62 50M64 62L72 54M74 66L82 58', '#ffffff', 3.5), L('M54 58L62 50M64 62L72 54M74 66L82 58', 'rosa', 1.4),
      H(30, 50, 6, 3, -40), S(102, 30, 8), S(76, 20, 5)]],
    trofeo: ['Trofeo', () => [
      L('M34 30Q10 30 16 52Q22 66 40 66M94 30Q118 30 112 52Q106 66 88 66', 'amar', 6),
      Pa('M30 18H98V44Q98 78 64 82Q30 78 30 44Z', 'amar'), R(56, 80, 16, 16, 3, 'amar'), R(38, 94, 52, 12, 5, 'mor'), R(32, 104, 64, 12, 5, 'lav'),
      Pa(estrella(64, 46, 13, 5.5), 'blanco'), H(40, 30, 4, 9, 10), S(110, 96, 7), S(18, 96, 6)]],
    raqueta: ['Tenis', () => [
      g('rotate(-40 64 64)', R(58, 76, 12, 44, 6, 'mor'), E(64, 44, 30, 38, 'rosa'), E(64, 44, 22, 30, 'blanco'),
        L('M50 26V62M57 18V70M64 16V72M71 18V70M78 26V62M44 34H84M42 44H86M44 54H84', 'gris', 1.6)),
      C(102, 98, 14, 'menta'), L('M90 92Q102 98 114 92', '#ffffff', 2.6), S(18, 24, 7)]],
    cronometro: ['Cronómetro', () => [
      R(56, 6, 16, 14, 5, 'mor'), R(90, 22, 14, 10, 4, 'mor', 'rotate(40 97 27)'), C(64, 70, 46, 'cel'), C(64, 70, 36, 'blanco'),
      Pa(cuna(64, 70, 30, -90, 10), 'rosa'), L('M64 70V44', 'mor', 4), C(64, 70, 5, 'mor', 2.4), H(44, 44, 8, 4), S(16, 26, 7)]],
  }],
  ['general', 'General', {
    estrellas: ['Estrellas', () => [Pa(estrella(58, 66, 44, 20), 'amar'), Pa(estrella(104, 26, 15, 7), 'rosa'), Pa(estrella(104, 100, 11, 5), 'cel'), H(46, 52, 6, 3.5), S(18, 22, 7)]],
    bombilla: ['Bombilla', () => [
      L('M64 6V14M26 24L32 30M102 24L96 30M12 62H20M108 62H116', 'amar', 4),
      Pa('M64 20C86 20 100 36 100 56C100 72 88 80 84 92H44C40 80 28 72 28 56C28 36 42 20 64 20Z', 'amar'),
      R(44, 92, 40, 12, 5, 'lav'), R(48, 102, 32, 10, 5, 'lav'), R(56, 110, 16, 8, 4, 'mor'), L('M54 90V70Q64 60 74 70V90', 'amar', 2.6), H(48, 40, 6, 9, 30)]],
    cohete: ['Cohete', () => [
      Pa('M56 96Q64 124 72 96Z', 'amar'), Pa('M42 70L26 96L44 92Z', 'rosa'), Pa('M86 70L102 96L84 92Z', 'rosa'),
      Pa('M64 8C86 24 90 60 84 96H44C38 60 42 24 64 8Z', 'blanco'), Pa('M64 8C74 16 80 26 82 34H46C48 26 54 16 64 8Z', 'rosa'),
      C(64, 56, 11, 'cel'), H(60, 52, 3.5, 2.5), R(52, 92, 24, 8, 4, 'lav'), S(108, 26, 8), S(18, 40, 6), S(110, 96, 5)]],
    cofre: ['Cofre de ideas', () => [
      L('M64 34V14M44 40L32 26M84 40L96 26', 'amar', 4), Pa(estrella(64, 16, 9, 4), 'amar'),
      R(16, 66, 96, 50, 8, 'melo'), Pa('M16 66Q16 38 44 38H84Q112 38 112 66Z', 'melo'),
      R(16, 60, 96, 12, 4, 'amar'), R(56, 62, 16, 22, 5, 'amar'), C(64, 76, 3, 'mor', 2), L('M40 44V112M88 44V112', 'melo', 3), H(30, 48, 8, 3, -10)]],
    birrete: ['Graduación', () => [
      Pa('M34 58V82Q64 98 94 82V58Z', 'mor'), Pa('M64 22L120 48L64 74L8 48Z', 'mor'), L('M64 48L100 60V88', 'amar', 3.5), R(94, 86, 12, 16, 4, 'amar'),
      H(48, 38, 10, 3, 20), S(20, 20, 8), S(112, 18, 5)]],
    corazon: ['Corazón', () => [
      Pa('M64 110C30 86 12 66 12 44C12 26 26 14 42 14C52 14 60 20 64 28C68 20 76 14 86 14C102 14 116 26 116 44C116 66 98 86 64 110Z', 'rosa'),
      H(36, 34, 10, 6), S(108, 104, 8), S(20, 104, 6)]],
    manzana: ['Manzana', () => [
      Pa('M64 34C52 24 18 22 18 62C18 92 40 118 64 108C88 118 110 92 110 62C110 22 76 24 64 34Z', 'rosa'),
      L('M64 34Q62 20 70 10', 'melo', 5), Pa('M68 22Q80 6 98 12Q86 28 68 22Z', 'menta'), H(36, 54, 7, 12, 20), S(112, 104, 7)]],
    diana: ['Objetivo', () => [
      C(60, 68, 46, 'rosa'), C(60, 68, 32, 'blanco'), C(60, 68, 18, 'rosa'), C(60, 68, 6, 'amar', 2.6),
      L('M60 68L106 22', 'mor', 5), Pa('M100 16L118 12L114 30L106 22Z', 'cel'), H(36, 44, 8, 4), S(18, 20, 7)]],
  }],
];

// ---------------- Escritura ----------------
const destino = path.join(app, 'public', 'ilus');
fs.mkdirSync(destino, { recursive: true });
for (const f0 of fs.readdirSync(destino)) if (f0.endsWith('.svg')) fs.rmSync(path.join(destino, f0)); // carpeta generada
const catalogo = [];
let total = 0, bytes = 0;
for (const [tema, nombre, piezas] of TEMAS) {
  const items = [];
  for (const [clave, [titulo, dibujo]] of Object.entries(piezas)) {
    usados = new Set();
    const cuerpo = dibujo().join('');
    const defs = [...usados].map((c) => `<radialGradient id="g${c}" cx=".32" cy=".28" r=".85"><stop offset="0" stop-color="${P[c][0]}"/><stop offset=".55" stop-color="${P[c][1]}"/><stop offset="1" stop-color="${P[c][2]}" stop-opacity=".55"/></radialGradient>`).join('');
    // fondo transparente; un poco de aire alrededor para que no se corte el contorno
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 136 136"><title>${titulo}</title><defs>${defs}</defs>${cuerpo}</svg>`;
    const id = `${tema}-${clave}`;
    fs.writeFileSync(path.join(destino, id + '.svg'), svg);
    items.push({ id, t: titulo }); total++; bytes += svg.length;
  }
  catalogo.push({ tema, t: nombre, items });
}
fs.writeFileSync(path.join(app, 'src', 'legacy', 'ilustraciones.json'), JSON.stringify(catalogo, null, 1) + '\n');
console.log(`${total} ilustraciones · ${(bytes / 1024).toFixed(1)} KB en total · media ${(bytes / total / 1024).toFixed(1)} KB`);
