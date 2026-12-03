import React, { useEffect, useState } from 'react';
import { claveMonstruo } from '../lib/arteCombate.js';

const BASE = '/img/sprites/';
const MON = (k, tam, suelo = 183, extra = {}) => ({ src: `${k}_sheet.png`, fw: 384, fh: 384, tam, cx: 300, suelo, ...extra });
const CLASE = (k, tam = 118) => ({ src: `${k}_sheet.png`, fw: 384, fh: 384, tam, cx: 80, suelo: 183 });
const HOJAS = {
  mago: CLASE('mago'), ladron: CLASE('ladron'), mercader: CLASE('mercader'),
  slime: { src: 'slime_sheet.png', fw: 912, fh: 912, tam: 128, cx: 300, suelo: 182 },
  murcielago: { src: 'murcielago_sheet.png', fw: 384, fh: 384, tam: 112, cx: 300, suelo: 168, vuela: true },
  golem: { src: 'golem_sheet.png', fw: 384, fh: 384, tam: 124, cx: 300, suelo: 181 },
  rata: MON('rata', 104), esqueleto: MON('esqueleto', 120), arana: MON('arana', 112), zombi: MON('zombi', 120),
  espectro: MON('espectro', 118, 176, { vuela: true }), escorpion: MON('escorpion', 108), hechicero: MON('hechicero', 126),
  dragon: MON('dragon', 126), titan: MON('titan', 116)
};

const CABALLERO = { caballero: true };
export const hojaHeroe = clase => (clase === 'mago' || clase === 'ladron' || clase === 'mercader' ? HOJAS[clase] : CABALLERO);
const CLAVES_SPRITE = ['slime', 'murcielago', 'golem', 'rata', 'esqueleto', 'arana', 'zombi', 'espectro', 'escorpion', 'hechicero', 'dragon', 'titan'];
export const hojaMonstruo = nombre => { const k = claveMonstruo(nombre); return CLAVES_SPRITE.includes(k) ? HOJAS[k] : null; };

export function useCuadro(tramos, fijo = 0) {
  const [f, setF] = useState(null);
  useEffect(() => {
    const ids = [];
    tramos.forEach(([a, b, cuadro]) => {
      ids.push(setTimeout(() => setF(cuadro), a));
      ids.push(setTimeout(() => setF(null), b));
    });
    return () => ids.forEach(clearTimeout);
  }, []);
  return f == null ? fijo : f;
}

export function Sprite({ hoja, cuadro }) {
  const { src, fw, fh, tam, cx, suelo } = hoja;
  const w = tam * fw / fh;
  return (
    <svg x={cx - w / 2} y={suelo - tam} width={w} height={tam} viewBox={`${cuadro * fw} 0 ${fw} ${fh}`} overflow="hidden" aria-hidden="true">
      <image href={BASE + src} width={fw * 3} height={fh} style={{ imageRendering: 'pixelated' }} />
    </svg>
  );
}

const CELDA = 256;
const CAB_ANIM = {
  idle: { src: 'caballero_idle.png', n: 8, cols: 8, fps: 8, loop: true },
  ataque: { src: 'caballero_ataque.png', n: 8, cols: 8, fps: 12, cw: 320 },
  bloqueo: { src: 'caballero_bloqueo.png', n: 6, cols: 6, fps: 10 },
  muerte: { src: 'caballero_muerte.png', n: 10, cols: 8, fps: 10, hold: true }
};
const CAB_GEO = { tam: 150, cx: 80, suelo: 181 };
const reducirMovimiento = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useCaballero(plan, fin) {
  const [s, setS] = useState(() => (fin && !plan.length ? { anim: fin, f: CAB_ANIM[fin].n - 1 } : { anim: 'idle', f: 0 }));
  useEffect(() => {
    if (fin && !plan.length) return undefined;
    const quieto = reducirMovimiento();
    const ids = [];
    let timer = null;
    const parar = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };
    const iniciar = anim => {
      parar();
      const a = CAB_ANIM[anim];
      let f = 0;
      setS({ anim, f });
      if (anim === 'idle' && quieto) return;
      timer = setInterval(() => {
        f += 1;
        if (f < a.n) {
          setS({ anim, f });
          return;
        }
        if (a.loop) {
          f = 0;
          setS({ anim, f });
          return;
        }
        parar();
        if (a.hold) return;
        if (fin) setS({ anim: fin, f: CAB_ANIM[fin].n - 1 });
        else iniciar('idle');
      }, 1000 / a.fps);
    };
    iniciar('idle');
    plan.forEach(([t, anim]) => ids.push(setTimeout(() => iniciar(anim), t)));
    return () => {
      parar();
      ids.forEach(clearTimeout);
    };
  }, []);
  return s;
}

export function Caballero({ plan = [], fin = null }) {
  const { anim, f } = useCaballero(plan, fin);
  const a = CAB_ANIM[anim];
  const cw = a.cw || CELDA;
  const { tam, cx, suelo } = CAB_GEO;
  const col = f % a.cols;
  const fila = Math.floor(f / a.cols);
  const filas = Math.ceil(a.n / a.cols);
  return (
    <svg x={cx - tam / 2} y={suelo - tam * 224 / CELDA} width={tam * cw / CELDA} height={tam} viewBox={`${col * cw} ${fila * CELDA} ${cw} ${CELDA}`} overflow="hidden" aria-hidden="true">
      <image href={BASE + a.src} width={a.cols * cw} height={filas * CELDA} style={{ imageRendering: 'pixelated' }} />
    </svg>
  );
}
