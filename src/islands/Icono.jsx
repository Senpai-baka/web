import React, { useState } from 'react';

// Carpeta pública con los PNG de objetos: public/img/items/<clave>.png
const BASE = '/img/items/';

// Claves que tienen PNG (nombre de archivo sin extensión).
const CLAVES = new Set([
  'adamantita', 'ambar', 'cana', 'carbon', 'cofre_madera', 'cofre_oro', 'cofre_plata',
  'diamante', 'elixir_fuerza', 'elixir_furia', 'elixir_suerte', 'escudo', 'esencia_cazador',
  'espada', 'estelar', 'filete', 'hacha', 'hierro', 'hongo', 'kit_reparacion', 'madera',
  'mithril', 'oro', 'perla', 'pez', 'pico', 'piedra_bendicion', 'piel_piedra', 'pocion',
  'pocion_energia', 'pocion_mayor', 'resina', 'rubi', 'tonico_fortuna'
]);

// Otras claves/nombres con las que el servidor puede llamar al mismo objeto.
const ALIAS = {
  cania: 'cana', cana_pescar: 'cana', cana_de_pescar: 'cana', cana_pesca: 'cana',
  lingote_hierro: 'hierro', lingote_oro: 'oro', lingote_mithril: 'mithril',
  rubi_rojo: 'rubi', cofre_madera_comun: 'cofre_madera',
  pocion_vida: 'pocion', pocion_menor: 'pocion', pocion_curacion: 'pocion',
  pocion_grande: 'pocion_mayor', tonico: 'tonico_fortuna', estrella: 'estelar',
  polvo_estelar: 'estelar', piedra_estelar: 'estelar', cristal_estelar: 'estelar',
  salmon: 'filete', pescado: 'pez', champinon: 'hongo', seta: 'hongo',
  tronco: 'madera', ambar_fosil: 'ambar', hacha_lenador: 'hacha', pico_minero: 'pico'
};

// Iconos del pack (64x64, pixel art): public/img/items/pack/<archivo>.png
const PACK = {
  amatista: 'amethyst_crystal', topacio: 'topaz_crystal', zafiro: 'sapphire_gem',
  esmeralda: 'emerald_gem', opalo: 'rainbow_gem', obsidiana: 'obsidian_crystal',
  pocion_vigor: 'amber_stamina_potion', brebaje_obsidiana: 'black_shadow_potion',
  tomo_sabio: 'gem_spellbook', menta: 'herb_bundle', ortiga: 'herb_bundle',
  // aproximados
  plata: 'iron_ingot', cobre: 'copper_coin', escama_leviatan: 'red_scale',
  savia: 'blue_slime_drop', abono: 'powder_jar', elixir_hallazgo: 'purple_magic_potion',
  elixir_titan: 'golden_elixir', cristal_vacio: 'crystal_ball', daily: 'royal_chest',
  xp: 'rune_scroll'
};
const enPack = k => Object.prototype.hasOwnProperty.call(PACK, k);

// Solo por clave exacta: como palabra suelta en un texto ("XP +30") no deben sustituir al emoji.
const SOLO_CLAVE = new Set(['xp', 'daily']);
Object.assign(ALIAS, {
  abono_magico: 'abono', daily_extra: 'daily', boost_xp: 'xp', boost_xp_x2: 'xp'
});

// Emoji de objetos sin ambigüedad (monedas, estrellas, etc. se dejan fuera a propósito).
const EMOJI = {
  '🪵': 'madera', '⛏️': 'pico', '⛏': 'pico', '🪓': 'hacha', '🎣': 'cana',
  '🐟': 'pez', '🍣': 'filete', '🍄': 'hongo', '💎': 'diamante', '🐚': 'perla', '🦪': 'perla'
};

const PALABRAS_VACIAS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'un', 'una']);

const slug = txt => String(txt || '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim()
  .split(' ')
  .filter(p => p && !PALABRAS_VACIAS.has(p))
  .join('_');

const valida = (k, porNombre) => {
  if (!k) return null;
  if (CLAVES.has(k) || (enPack(k) && !(porNombre && SOLO_CLAVE.has(k)))) return k;
  const a = ALIAS[k];
  return a && (CLAVES.has(a) || enPack(a)) ? a : null;
};

const ruta = k => BASE + (CLAVES.has(k) ? k : 'pack/' + PACK[k]) + '.png';

// Equipo: un icono por tipo; el arma cambia según el emoji que mande el servidor.
const EQUIPO = {
  arma: 'longsword', casco: 'knight_helmet', coraza: 'plate_armor', pantalones: 'adventurer_pants',
  guantes: 'steel_gauntlet', botas: 'iron_boots', amuleto: 'ruby_amulet', apoyo: 'coin_pouch'
};
const ARMA_EMOJI = {
  '\u{1F5E1}': 'longsword', '\u2694': 'longsword', '\u{1F3F9}': 'longbow',
  '\u{1FA84}': 'star_wand', '\u{1F531}': 'spear', '\u{1FA93}': 'battle_axe', '\u{1F528}': 'spiked_mace'
};

export function equipoUrl({ tipo, emoji } = {}) {
  const e = String(emoji || '').replace(/\uFE0F/g, '');
  const propio = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null);
  const f = (tipo === 'arma' && propio(ARMA_EMOJI, e)) || propio(EQUIPO, tipo);
  return f ? BASE + 'pack/' + f + '.png' : null;
}

// Icono de una pieza de equipo; si no hay PNG (o falla) muestra el emoji.
export function IconoEquipo({ tipo, emoji, cls = 'ico-slot' }) {
  const src = equipoUrl({ tipo, emoji });
  const [malo, setMalo] = useState(null);
  if (!src || malo === src) return <>{emoji || ''}</>;
  return (
    <img
      className={'ico-img' + (cls ? ' ' + cls : '')}
      src={src}
      alt=""
      draggable="false"
      decoding="async"
      onError={() => setMalo(src)}
    />
  );
}

// Devuelve la URL del PNG o null si ese objeto no tiene imagen.
export function iconoUrl({ clave, nombre, emoji } = {}) {
  const k = valida(slug(clave))
    || valida(String(clave || '').toLowerCase())
    || valida(slug(nombre), true)
    || (emoji ? valida(EMOJI[emoji] || EMOJI[String(emoji).replace(/️/g, '')]) : null);
  return k ? ruta(k) : null;
}

export const tieneIcono = o => !!iconoUrl(o);

// Imagen del objeto; si no hay PNG (o falla la carga) muestra el emoji de siempre.
export function Icono({ clave, nombre, emoji, cls = '' }) {
  const src = iconoUrl({ clave, nombre, emoji });
  const [malo, setMalo] = useState(null);
  if (!src || malo === src) return <>{emoji || ''}</>;
  return (
    <img
      className={'ico-img' + (cls ? ' ' + cls : '')}
      src={src}
      alt=""
      draggable="false"
      decoding="async"
      onError={() => setMalo(src)}
    />
  );
}

// Versión en línea para textos: <Emo o={objeto} /> reemplaza a {objeto.emoji}.
export function Emo({ o, clave, nombre, emoji }) {
  const c = clave ?? o?.clave ?? o?.k;
  const n = nombre ?? o?.nombre;
  const e = emoji ?? o?.emoji;
  return <Icono clave={c} nombre={n} emoji={e} cls="ico-i" />;
}

// ---- Texto con emojis -> imágenes ------------------------------------------------
// Para cadenas que llegan del servidor ("🪵 Madera x3", "Obtuviste 🧪 Poción mayor").
// Mira el nombre que sigue al emoji; si coincide con un PNG lo sustituye. Si no, deja el emoji.
const PICTO = /\p{Extended_Pictographic}(?:\ufe0f|\u200d\p{Extended_Pictographic})*/gu;
const EMOJI_TEXTO = { ...EMOJI };
delete EMOJI_TEXTO['💎']; // en texto suele ser la moneda de gemas

function nombreTras(txt, desde) {
  const resto = txt.slice(desde).replace(/^[\s\ufe0f]+/, '');
  const frag = resto.split(/[·,;:()!?.\n\u2022|]|\p{Extended_Pictographic}/u)[0];
  const pal = frag.trim().split(/\s+/).filter(Boolean);
  return pal.slice(0, 4);
}

function claveTexto(txt, fin, emoji) {
  const pal = nombreTras(txt, fin);
  for (let n = pal.length; n >= 1; n--) {
    const u = iconoUrl({ nombre: pal.slice(0, n).join(' ') });
    if (u) return u;
  }
  const k = EMOJI_TEXTO[emoji] || EMOJI_TEXTO[emoji.replace(/\ufe0f/g, '')];
  return k && CLAVES.has(k) ? BASE + k + '.png' : null;
}

export function conIconos(txt) {
  if (typeof txt !== 'string' || !txt) return txt;
  PICTO.lastIndex = 0;
  if (!PICTO.test(txt)) return txt;
  PICTO.lastIndex = 0;
  const partes = [];
  let ult = 0;
  let m;
  let i = 0;
  while ((m = PICTO.exec(txt))) {
    const fin = m.index + m[0].length;
    const src = claveTexto(txt, fin, m[0]);
    if (!src) continue;
    if (m.index > ult) partes.push(txt.slice(ult, m.index));
    partes.push(<ImgTexto key={'i' + i++} src={src} emoji={m[0]} />);
    ult = fin;
  }
  if (!partes.length) return txt;
  if (ult < txt.length) partes.push(txt.slice(ult));
  return partes;
}

function ImgTexto({ src, emoji }) {
  const [malo, setMalo] = useState(false);
  if (malo) return <>{emoji}</>;
  return <img className="ico-img ico-i" src={src} alt="" draggable="false" decoding="async" onError={() => setMalo(true)} />;
}

// <Rico>{'🪵 Madera x3'}</Rico>
export function Rico({ children }) {
  return <>{conIconos(children)}</>;
}
