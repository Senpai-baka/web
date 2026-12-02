import React, { useEffect, useRef, useState } from 'react';
import { fmt } from '../lib/format.js';
import { ICONOS } from '../core/datos.js';
import { useEstado } from '../core/estado.js';
import { cerrarHoja } from '../core/acciones.js';
import Svg from './Svg.jsx';
import { NAVIDAD, Guirnalda } from './Navidad.jsx';

const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;

function Contar({ valor }) {
  const [n, setN] = useState(reducir ? valor : 0);
  useEffect(() => {
    if (reducir) {
      setN(valor);
      return undefined;
    }
    let vivo = true;
    const t0 = performance.now();
    const paso = t => {
      if (!vivo) return;
      const p = Math.min(1, (t - t0) / 900);
      setN(Math.round(valor * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
    return () => { vivo = false; };
  }, [valor]);
  return <>{fmt(Math.abs(n))}</>;
}

const ESTRELLA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 L14.5 9.5 L21 12 L14.5 14.5 L12 21 L9.5 14.5 L3 12 L9.5 9.5Z"/></svg>';

function Premios({ monedas, xp }) {
  return (
    <div className={'premios' + (monedas && xp ? ' dos' : '')} id="h-premios">
      {monedas ? (
        <div className={'premio mon' + (monedas < 0 ? ' neg' : '')}>
          <Svg html={ICONOS.moneda} />
          <b>{monedas < 0 ? '−' : '+'}<Contar valor={monedas} /></b>
          <span>Monedas</span>
        </div>
      ) : null}
      {xp ? (
        <div className="premio xp">
          <Svg html={ESTRELLA} />
          <b>+<Contar valor={xp} /></b>
          <span>Experiencia</span>
        </div>
      ) : null}
    </div>
  );
}

export function Hoja() {
  const h = useEstado(s => s.hoja);
  const boton = useRef(null);
  const abierta = !!(h && h.abierta);
  useEffect(() => {
    if (abierta && boton.current) boton.current.focus();
  }, [h]);
  const col = (h && h.col) || '#a9b0c4';
  const rareza = h && h.rareza ? 'Rareza: ' + h.rareza : '';
  const clase = 'hoja' + (h && h.mal ? ' mal' : '') + (h && !h.mal && h.rareza === 'Legendaria' ? ' leg' : '') + (h && h.nivel ? ' nivel' : '');
  return (
    <div className="sheet" id="hoja" hidden={!abierta} role="dialog" aria-modal="true" aria-labelledby="h-titulo">
      <div className={clase} style={{ '--col': col }}>
        {NAVIDAD && <Guirnalda className="nv-g-hoja" ancho={110} />}
        <span className="h-asa" aria-hidden="true" />
        <img className="h-carta" id="h-carta" alt="" referrerPolicy="no-referrer" hidden={!(h && h.imagen)} src={(h && h.imagen) || undefined} />
        <div className="halo" id="halo" style={{ '--col': col, color: col }}>
          <span id="h-icono" dangerouslySetInnerHTML={{ __html: (h && h.icono) || '' }} />
        </div>
        <p className="mut peq" id="h-zona" style={{ margin: 0 }}>{(h && h.zona) || ''}</p>
        <h2 id="h-titulo">{h ? h.titulo : ''}</h2>
        <p className="rar" id="h-rareza" style={{ color: col }}>{rareza}</p>
        {abierta && h && (h.monedas || h.xp) ? <Premios key={h.titulo + ':' + h.monedas + ':' + h.xp} monedas={h.monedas} xp={h.xp} /> : null}
        <div className="chips" id="h-chips">{h ? h.chips.map((t, i) => <span key={i}>{t}</span>) : null}</div>
        <p className="mut peq" id="h-espera">{(h && h.pie) || ''}</p>
        <button className="btn" id="h-ok" ref={boton} onClick={cerrarHoja}>{(h && h.boton) || 'Volver a acciones'}</button>
      </div>
    </div>
  );
}

export function Toast() {
  const txt = useEstado(s => s.toast);
  return <div id="toast" role="status" hidden={!txt}>{txt || ''}</div>;
}
