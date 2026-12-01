import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDeAhora } from '../core/reloj.js';

const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DIA = 864e5;

function forzada() {
  try {
    return new URLSearchParams(location.search).has('navidad') || localStorage.getItem('isla-navidad') === '1';
  } catch (_) {
    return false;
  }
}

export function esNavidad(f = new Date()) {
  const m = f.getMonth();
  return m === 11 || (m === 0 && f.getDate() <= 6) || forzada();
}

export const NAVIDAD = esNavidad();

export function marcarNavidad() {
  document.documentElement.classList.toggle('navidad', NAVIDAD);
}

const FOCOS = ['#ff5a6e', '#ffd36b', '#6be3a0', '#7cc4ff', '#ff9bd8'];
const BOLAS = ['nv-bola-r', 'nv-bola-o', 'nv-bola-v'];
const curva = t => 6 * (1 - t) * (1 - t) + 72 * (1 - t) * t + 6 * t * t;
const PUNTOS = [0.17, 0.36, 0.64, 0.83].map(t => ({ x: 120 * t, y: curva(t) }));

function Lazo({ x }) {
  return (
    <g className="nv-lazo" transform={`translate(${x} 5)`}>
      <path d="M0 0 L-5 13 L-2.6 11.6 L-1.4 14.4 Z M0 0 L5 13 L2.6 11.6 L1.4 14.4 Z" className="nv-lazo-cola" />
      <path d="M0 0 C-4 -7 -12 -6 -11 -1 C-10 4 -4 3 0 0 Z M0 0 C4 -7 12 -6 11 -1 C10 4 4 3 0 0 Z" />
      <circle r="2.4" className="nv-lazo-nudo" />
    </g>
  );
}

function Tramo({ i, fin }) {
  const c0 = (i * 4) % FOCOS.length;
  return (
    <svg className="nv-tramo" viewBox="0 0 120 50" preserveAspectRatio="none">
      <path className="nv-c0" d="M0 6 Q60 36 120 6" />
      <path className="nv-c1" d="M0 6 Q60 36 120 6" />
      <path className="nv-c2" d="M0 6 Q60 36 120 6" />
      <path className="nv-c3" d="M0 6 Q60 36 120 6" />
      <path className="nv-c4" d="M0 3.5 Q60 33.5 120 3.5" />
      <g className="nv-bola">
        <line x1="60" y1="21" x2="60" y2="30" />
        <circle cx="60" cy="35.5" r="5.6" className={BOLAS[i % 3]} />
        <rect x="58.2" y="28.6" width="3.6" height="2.4" rx=".6" className="nv-tapa" />
        <ellipse cx="58" cy="33.6" rx="1.6" ry="1.1" className="nv-brillo" />
      </g>
      {PUNTOS.map((p, k) => {
        const col = FOCOS[(c0 + k) % FOCOS.length];
        return (
          <g key={k} className="nv-foco" transform={`translate(${p.x.toFixed(1)} ${(p.y + 3).toFixed(1)})`} style={{ '--c': col, animationDelay: ((i * 0.53 + k * 0.41) % 1.8).toFixed(2) + 's' }}>
            <circle cy="5" r="7" className="nv-halo" />
            <rect x="-1.5" y="-1" width="3" height="2.6" rx=".5" className="nv-tapa" />
            <ellipse cy="5" rx="2.5" ry="3.8" className="nv-vidrio" />
            <ellipse cx="-.8" cy="3.6" rx=".7" ry="1.2" className="nv-brillo" />
          </g>
        );
      })}
      <Lazo x={0} />
      {fin && <Lazo x={120} />}
    </svg>
  );
}

export function Guirnalda({ className, ancho = 120 }) {
  const ref = useRef(null);
  const [n, setN] = useState(3);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const medir = () => {
      const w = el.clientWidth;
      if (w) setN(Math.max(2, Math.round(w / ancho)));
    };
    medir();
    if (!window.ResizeObserver) return undefined;
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ancho]);
  return (
    <div ref={ref} className={'nv-guirnalda' + (className ? ' ' + className : '')} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <Tramo key={i} i={i} fin={i === n - 1} />)}
    </div>
  );
}

function Pino({ x, y, s, nieve }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-1.6" y="-2" width="3.2" height="6" className="nv-pino-tronco" />
      <path d="M0 -34 L9 -20 H5 L13 -8 H7 L16 2 H-16 L-7 -8 H-13 L-5 -20 H-9 Z" className="nv-pino" />
      {nieve && <path d="M0 -34 L4.6 -27 L1.5 -28 L-1.5 -26 L-4.6 -27 Z M-5 -20 L-1 -18.5 L2.5 -20 L5 -20 L1 -17 L-3 -18 Z M-7 -8 L-2 -6 L3 -8 L7 -8 L2 -5 L-4 -6 Z M-16 2 L-9 0 L-3 1.8 L4 0 L11 1.6 L16 2 Z" className="nv-pino-nieve" />}
    </g>
  );
}

function Paisaje() {
  return (
    <svg className="nv-paisaje" viewBox="0 0 400 112" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="nv-cielo-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1440" />
          <stop offset=".7" stopColor="#3a2d6e" />
          <stop offset="1" stopColor="#5b4688" />
        </linearGradient>
        <radialGradient id="nv-luna-g">
          <stop offset="0" stopColor="#fff6d8" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff6d8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="112" fill="url(#nv-cielo-g)" />
      <g className="nv-estrellas">
        {[[22, 18], [64, 34], [98, 12], [140, 28], [176, 10], [212, 38], [246, 20], [282, 44], [372, 22], [388, 52], [40, 50], [120, 54], [196, 56]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 ? 0.8 : 1.3} style={{ animationDelay: (i * 0.37 % 3).toFixed(2) + 's' }} />
        ))}
      </g>
      <circle cx="320" cy="56" r="38" fill="url(#nv-luna-g)" />
      <circle cx="320" cy="56" r="14" className="nv-luna" />
      <circle cx="315" cy="60" r="3" className="nv-crater" />
      <circle cx="325" cy="51" r="1.9" className="nv-crater" />
      <path d="M0 82 Q50 66 110 76 T230 70 T340 74 T400 68 V112 H0 Z" className="nv-loma-lejos" />
      <g className="nv-pinos-lejos">
        <Pino x={30} y={80} s={0.55} />
        <Pino x={46} y={78} s={0.45} />
        <Pino x={150} y={76} s={0.5} />
        <Pino x={168} y={75} s={0.4} />
        <Pino x={300} y={77} s={0.5} />
        <Pino x={384} y={72} s={0.55} />
      </g>
      <path d="M0 98 Q80 84 170 94 T330 90 T400 92 V112 H0 Z" className="nv-loma" />
      <g className="nv-cabana" transform="translate(236 92)">
        <circle className="nv-humo" cx="12" cy="-26" r="3" />
        <circle className="nv-humo h2" cx="12" cy="-26" r="3.6" />
        <circle className="nv-humo h3" cx="12" cy="-26" r="4.2" />
        <rect x="10" y="-25" width="4" height="8" className="nv-chimenea" />
        <rect x="-14" y="-14" width="28" height="16" className="nv-muro" />
        <path d="M-18 -13 L0 -27 L18 -13 Z" className="nv-techo" />
        <path d="M-19 -12.5 L0 -27.5 L19 -12.5 L15 -12 L0 -24 L-15 -12 Z" className="nv-techo-nieve" />
        <rect x="-9" y="-9" width="7" height="6" className="nv-ventana" />
        <rect x="3" y="-9" width="6" height="11" className="nv-puerta" />
      </g>
      <Pino x={92} y={98} s={0.95} nieve />
      <Pino x={112} y={100} s={0.7} nieve />
      <Pino x={196} y={98} s={0.8} nieve />
      <Pino x={286} y={97} s={0.9} nieve />
      <Pino x={358} y={100} s={1.05} nieve />
      <path d="M0 106 Q60 98 130 104 T260 102 T400 104 V112 H0 Z" className="nv-nieve-frente" />
    </svg>
  );
}

function Trineo() {
  return (
    <svg viewBox="0 0 240 80" aria-hidden="true">
      <defs>
        <g id="nv-reno">
          <ellipse cx="0" cy="0" rx="13" ry="5.5" />
          <path d="M9 -2 L15 -10 L19 -9 L13 1 Z" />
          <ellipse cx="19" cy="-11" rx="5" ry="3" />
          <path d="M17 -13 l-2 -7 m1 3 l-4 -2 M20 -13 l2 -7 m-1 3 l4 -2" className="nv-linea" strokeWidth="1.4" />
          <path d="M-9 3 l-6 9 M-5 3 l-2 10 M6 3 l5 9 M9 3 l8 7" className="nv-linea" strokeWidth="2" />
        </g>
      </defs>
      <g transform="translate(240 0) scale(-1 1)">
        <g className="nv-estela">
          {[[250, 60, 1.8], [262, 52, 1.2], [274, 62, 1.5], [290, 55, 1], [304, 64, 1.3], [320, 58, 0.9], [338, 63, 1.1]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} style={{ animationDelay: i * 0.18 + 's' }} />
          ))}
        </g>
        <path d="M40 34 L150 42 M78 36 L150 44" className="nv-linea" strokeWidth="1" />
        <use href="#nv-reno" x="22" y="34" />
        <use href="#nv-reno" x="62" y="38" />
        <use href="#nv-reno" x="102" y="42" />
        <circle cx="46" cy="23" r="2.6" className="nv-nariz" />
        <circle cx="190" cy="22" r="7" />
        <path d="M180 28 Q190 22 200 30 L202 46 H178 Z" />
        <path d="M200 30 l14 -6 q8 -2 8 6 l-8 12 Z" />
        <path d="M150 40 H214 Q226 40 228 26 L234 26 Q232 54 210 56 H158 Q150 56 150 48 Z" />
        <path d="M146 62 Q148 68 158 68 H220 Q230 68 232 58" className="nv-linea" strokeWidth="2.5" />
        <path d="M164 56 V67 M214 56 V67" className="nv-linea" strokeWidth="2" />
      </g>
    </svg>
  );
}

export function BannerNavidad({ fondo }) {
  return (
    <div className={'nv-banner' + (fondo ? ' con-fondo' : '')} aria-hidden="true">
      {fondo ? <Paisaje /> : (
        <svg className="nv-montoncito" viewBox="0 0 400 20" preserveAspectRatio="none">
          <path d="M0 20 V12 Q40 4 90 10 T190 8 T300 11 T400 7 V20 Z" />
        </svg>
      )}
      <div className="nv-trineo"><Trineo /></div>
      <Guirnalda className="nv-g-banner" ancho={82} />
    </div>
  );
}

export function Gorro({ className }) {
  return (
    <svg className={'nv-gorro' + (className ? ' ' + className : '')} viewBox="0 0 64 56" aria-hidden="true">
      <path className="nv-gorro-rojo" d="M8 44 C12 22 28 6 48 7 C58 8 61 18 57 27 C53 21 47 21 45 25 C41 33 44 40 46 44 Z" />
      <path className="nv-gorro-sombra" d="M30 12 C38 9 46 9 50 12 C44 14 38 22 36 32 C34 24 32 18 30 12 Z" />
      <rect className="nv-gorro-piel" x="3" y="39" width="48" height="12" rx="6" />
      <circle className="nv-gorro-piel" cx="57" cy="29" r="6.5" />
    </svg>
  );
}

const ARO = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  return { x: 50 + Math.cos(a) * 49, y: 50 + Math.sin(a) * 49, c: FOCOS[i % FOCOS.length], d: ((i * 0.29) % 1.8).toFixed(2) };
});

export function LucesAro() {
  return (
    <svg className="nv-aro" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="49" className="nv-aro-cable" />
      {ARO.map((f, i) => (
        <g key={i} className="nv-foco" style={{ '--c': f.c, animationDelay: f.d + 's' }}>
          <circle cx={f.x} cy={f.y} r="5" className="nv-halo" />
          <circle cx={f.x} cy={f.y} r="2.1" className="nv-vidrio" />
        </g>
      ))}
    </svg>
  );
}

function hoy(ahora) {
  const f = new Date(ahora);
  return new Date(f.getFullYear(), f.getMonth(), f.getDate());
}

function cuenta(ahora) {
  const d = hoy(ahora);
  const y = d.getFullYear();
  const dif = (a, b) => Math.round((b - a) / DIA);
  const tramo = (titulo, sub, desde, hasta) => {
    const n = dif(d, hasta);
    const total = Math.max(1, dif(desde, hasta));
    return { titulo, sub, n, pct: Math.round(Math.min(1, Math.max(0, 1 - n / total)) * 100) };
  };
  if (d.getMonth() === 0) {
    if (d.getDate() === 1) return { titulo: '¡Feliz Año Nuevo!', sub: 'Que este año te traiga puro botín legendario', n: 0, pct: 100 };
    if (d.getDate() === 6) return { titulo: 'Hoy es Día de Reyes', sub: 'Revisa tus zapatos y tu inventario', n: 0, pct: 100 };
    return tramo('Día de Reyes', 'Se acerca la rosca', new Date(y, 0, 1), new Date(y, 0, 6));
  }
  if (d.getMonth() !== 11 || d.getDate() < 24) return tramo('Nochebuena', 'Temporada navideña en Isla', new Date(y, 11, 1), new Date(y, 11, 24));
  if (d.getDate() === 24) return { titulo: 'Hoy es Nochebuena', sub: 'Que la cena venga con doble XP', n: 0, pct: 100 };
  if (d.getDate() === 25) return { titulo: '¡Feliz Navidad!', sub: 'Gracias por jugar en Isla', n: 0, pct: 100 };
  return tramo('Año Nuevo', 'Últimos días del año', new Date(y, 11, 25), new Date(y + 1, 0, 1));
}

function ArbolFranja() {
  return (
    <svg className="nv-arbol" viewBox="0 0 40 44" aria-hidden="true">
      <path d="M20 9 L28 19 H24 L32 29 H27 L35 39 H5 L13 29 H8 L16 19 H12 Z" className="nv-arbol-copa" />
      <path d="M13 21 Q20 25 27 20 M10 31 Q20 36 30 30" className="nv-arbol-cinta" />
      <rect x="17.5" y="39" width="5" height="4" rx="1" className="nv-arbol-tronco" />
      {[[15, 23, 0], [24, 24, 1], [12, 33, 2], [21, 34, 3], [29, 32, 4], [20, 15, 1]].map(([x, y, c], i) => (
        <circle key={i} cx={x} cy={y} r="1.8" className="nv-arbol-luz" style={{ '--c': FOCOS[c], animationDelay: i * 0.3 + 's' }} />
      ))}
      <path d="M20 1 L22 6 L27 6.2 L23 9.2 L24.6 14 L20 11.2 L15.4 14 L17 9.2 L13 6.2 L18 6 Z" className="nv-arbol-estrella" />
    </svg>
  );
}

export function FranjaNavidad() {
  const c = useDeAhora(ahora => JSON.stringify(cuenta(ahora)));
  const { titulo, sub, n, pct } = JSON.parse(c);
  return (
    <div className="nv-franja">
      <div className="nv-franja-in">
        <ArbolFranja />
        <div className="nv-franja-txt">
          <strong>{titulo}</strong>
          <span>{sub}</span>
        </div>
        {n > 0 && (
          <div className="nv-franja-cuenta">
            <b>{n}</b>
            <span>{n === 1 ? 'día' : 'días'}</span>
          </div>
        )}
      </div>
      <div className="nv-franja-barra" aria-hidden="true"><i style={{ width: pct + '%' }} /></div>
    </div>
  );
}

function sprite() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, 'rgba(244,239,255,1)');
  r.addColorStop(0.45, 'rgba(244,239,255,.55)');
  r.addColorStop(1, 'rgba(244,239,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 32, 32);
  return c;
}

export function Nieve() {
  const ref = useRef(null);
  useEffect(() => {
    if (reducir) return undefined;
    const cv = ref.current;
    const ctx = cv.getContext('2d');
    const img = sprite();
    let W = 0;
    let H = 0;
    let copos = [];
    let id = 0;
    let vivo = true;
    let t = 0;
    const nuevo = todo => {
      const z = Math.random();
      const cerca = z > 0.92;
      const r = cerca ? 3.5 + Math.random() * 3 : 0.7 + z * 2.2;
      return { x: Math.random() * W, y: todo ? Math.random() * H : -10, z, r, v: 0.2 + z * 0.75, f: Math.random() * 6.28, a: cerca ? 0.22 : 0.35 + z * 0.5 };
    };
    const medir = () => {
      const D = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth;
      H = innerHeight;
      cv.width = Math.round(W * D);
      cv.height = Math.round(H * D);
      ctx.setTransform(D, 0, 0, D, 0, 0);
      const n = Math.min(150, Math.round(W * H / 4200));
      while (copos.length < n) copos.push(nuevo(true));
      copos.length = n;
    };
    const paso = () => {
      if (!vivo) return;
      id = requestAnimationFrame(paso);
      if (document.hidden || !cv.getClientRects().length) return;
      t += 0.004;
      const viento = Math.sin(t) * 0.35 + Math.sin(t * 2.7) * 0.15;
      ctx.clearRect(0, 0, W, H);
      for (const c of copos) {
        c.f += 0.01 + c.z * 0.01;
        c.y += c.v;
        c.x += Math.sin(c.f) * (0.2 + c.z * 0.3) + viento * (0.3 + c.z);
        if (c.y > H + 10) Object.assign(c, nuevo(false));
        if (c.x > W + 10) c.x = -10;
        else if (c.x < -10) c.x = W + 10;
        const s = c.r * 2.6;
        ctx.globalAlpha = c.a;
        ctx.drawImage(img, c.x - s / 2, c.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };
    medir();
    addEventListener('resize', medir);
    id = requestAnimationFrame(paso);
    return () => {
      vivo = false;
      cancelAnimationFrame(id);
      removeEventListener('resize', medir);
    };
  }, []);
  return <canvas className="nv-nieve" ref={ref} aria-hidden="true" />;
}
