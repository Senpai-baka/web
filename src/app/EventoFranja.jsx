import React, { useEffect, useRef, useState } from 'react';
import { useDeAhora } from '../core/reloj.js';

const CLAVE = 'isla-ev-abierto';
const URGENTE_MS = 10 * 60 * 1000;

export function restaMin(s) {
  const m = Math.max(1, Math.ceil(s / 60));
  if (m < 60) return m + ' min';
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? h + ' h ' + r + ' min' : h + ' h';
}

const TEXTO_EVENTO = {
  fiebre: 'Una profesión paga más y su maestría avanza más rápido en ese grupo.',
  clima: 'Un clima forzado mejora tus ganancias según la actividad.',
  doble: 'Tus monedas valen el doble al cazar, recolectar y cobrar recompensas.'
};

const trazo = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };

const ICONOS = {
  doble: (
    <svg viewBox="0 0 24 24" {...trazo} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7 C15 9 15 13 12 17 C9 13 9 9 12 7Z" />
    </svg>
  ),
  fiebre: (
    <svg viewBox="0 0 24 24" {...trazo} aria-hidden="true">
      <path d="M12 3 L14 10 L21 12 L14 14 L12 21 L10 14 L3 12 L10 10 Z" />
    </svg>
  ),
  clima: (
    <svg viewBox="0 0 24 24" {...trazo} aria-hidden="true">
      <path d="M7 18 H17 A4 4 0 0 0 17 10 A6 6 0 0 0 6 11 A3.5 3.5 0 0 0 7 18 Z" />
    </svg>
  )
};

const FLECHA = (
  <svg className="ev-flecha" viewBox="0 0 24 24" {...trazo} strokeWidth={2.2} aria-hidden="true">
    <path d="M6 9 L12 15 L18 9" />
  </svg>
);

function leerAbierto() {
  try { return sessionStorage.getItem(CLAVE) === '1'; } catch (_) { return false; }
}

function guardarAbierto(v) {
  try { sessionStorage.setItem(CLAVE, v ? '1' : '0'); } catch (_) {}
}

function EventoFila({ g, meT }) {
  const vence = meT + g.restaS * 1000;
  const resta = useDeAhora(ahora => (vence > ahora ? restaMin((vence - ahora) / 1000) : ''));
  if (!resta) return null;
  return (
    <li>
      <span>{g.emoji} {g.nombre} <span className="mut">· {g.grupo}</span></span>
      <b>x{g.mult} · {resta}</b>
    </li>
  );
}

export default function EventoFranja({ me, meT, chica, className }) {
  const ev = me.evento;
  const vence = ev && ev.activo && ev.restaS > 0 ? meT + ev.restaS * 1000 : 0;
  const resta = useDeAhora(ahora => (vence > ahora ? restaMin((vence - ahora) / 1000) : ''));
  const urge = useDeAhora(ahora => vence > ahora && vence - ahora <= URGENTE_MS);
  const activo = !!resta;
  const ultimo = useRef(null);
  if (activo) ultimo.current = { ev, resta };
  const [abierto, setAbierto] = useState(leerAbierto);
  const [presente, setPresente] = useState(activo);
  const [dentro, setDentro] = useState(false);

  useEffect(() => {
    if (activo) {
      setPresente(true);
      const t = setTimeout(() => setDentro(true), 30);
      return () => clearTimeout(t);
    }
    setDentro(false);
    const t = setTimeout(() => setPresente(false), 340);
    return () => clearTimeout(t);
  }, [activo]);

  if (!presente || !ultimo.current) return null;

  const v = ultimo.current;
  const datos = v.ev || {};
  const grupos = Array.isArray(datos.grupos) ? datos.grupos : [];
  const tipo = TEXTO_EVENTO[datos.tipo] ? datos.tipo : 'doble';
  const alternar = () => {
    const sig = !abierto;
    setAbierto(sig);
    guardarAbierto(sig);
  };

  return (
    <div className={'ev-envol' + (dentro ? ' dentro' : '') + (className ? ' ' + className : '')}>
      <div className="ev-hueco">
        <div className={'ev-franja' + (abierto ? ' abierta' : '') + (urge ? ' urge' : '') + (chica ? ' chica' : '')}>
          <button type="button" className="ev-cab" aria-expanded={abierto} onClick={alternar}>
            <span className="ev-em" aria-hidden="true">{datos.emoji || '🎉'}</span>
            <span className="ev-nom">{datos.nombre || 'Evento'}</span>
            <b className="ev-x">{ICONOS[tipo]}x{datos.mult || 2}</b>
            <span className="ev-t">{v.resta}</span>
            {FLECHA}
          </button>
          <div className="ev-detalle" aria-hidden={!abierto}>
            <div className="ev-detalle-in">
              <p className="mut peq">{TEXTO_EVENTO[tipo]}</p>
              {grupos.length > 0 && (
                <ul className="ev-grupos mut peq">
                  {grupos.map((g, i) => <EventoFila key={i + g.grupo} g={g} meT={meT} />)}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
