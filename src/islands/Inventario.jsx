import React, { useEffect, useState } from 'react';
import { useMe } from '../bridge/store.js';
import { inventarioSeccion, cambiarInventario } from '../bridge/acciones.js';
import { fmt } from '../lib/format.js';
import { API } from '../lib/api.js';
import { Ava } from '../app/Foto.jsx';
import Objetos from './inventario/Objetos.jsx';
import Equipo from './inventario/Equipo.jsx';
import Forja from './inventario/Forja.jsx';
import PerfilHeroe from './PerfilHeroe.jsx';

const OPCIONES = [
  ['equipo', 'Equipo', <path d="M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6Z" />],
  ['heroe', 'Héroe', <><path d="M5 14 A7 7 0 0 1 19 14 V19 H5Z" /><path d="M12 7 V13" /><path d="M9 14 H15" /></>],
  ['objetos', 'Mochila', <><path d="M9 6 V5 A3 3 0 0 1 15 5 V6" /><path d="M5 10 A4 4 0 0 1 9 6 H15 A4 4 0 0 1 19 10 V20 H5 Z" /><path d="M9 14 H15 V17 H9 Z" /></>],
  ['forja', 'Forja', <><path d="M3 8 H17 C17 11 14 12 12 12 V15 H15 V18 H7 V15 H10 V12 C7 12 5 10 3 8Z" /><path d="M17 8 H21" /></>]
];

const SUBTITULO = {
  objetos: 'Cofres, herramientas, consumibles, materiales y reliquias en tu mochila.',
  equipo: 'Lo que llevas puesto, tu bolsa y su mantenimiento.',
  heroe: 'Clase, atributos, talentos y expediciones.',
  forja: 'Fabrica, prepara elixires y vende materiales.'
};

const trazo = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' };

function Banner({ v }) {
  const [fallo, setFallo] = useState(false);
  const [listo, setListo] = useState(false);
  useEffect(() => {
    setFallo(false);
    setListo(false);
  }, [v]);
  const revisar = img => {
    if (img && img.complete && img.naturalWidth) setListo(true);
  };
  return (
    <div className="iv-banner">
      {v && !fallo ? (
        <img
          ref={revisar}
          className={listo ? 'listo' : undefined}
          src={`${API}/api/banner?v=${v}`}
          alt=""
          decoding="async"
          onLoad={() => setListo(true)}
          onError={() => setFallo(true)}
        />
      ) : null}
    </div>
  );
}

function Heroe({ me }) {
  const pct = me.xpSig ? Math.min(100, me.xp / me.xpSig * 100) : 0;
  return (
    <section className="iv-hero" aria-label="Tu héroe">
      <Banner v={me.banner} />
      <div className="iv-hero-in">
        <div className="iv-ava">
          <Ava me={me} t={72} />
          {me.prestigio ? <span className="iv-corona" title="Prestigio">★<b>{me.prestigio}</b></span> : null}
        </div>
        <div className="iv-quien">
          <h1 className="pag">RPG</h1>
          <p className="iv-alias nombre-vivo">{me.alias}</p>
          {me.clase ? <span className="iv-clase">{me.clase.emoji} {me.clase.nombre}</span> : <span className="iv-clase sin">Sin clase</span>}
        </div>
        <div className="iv-nv"><small>Nivel</small><b>{me.nivel ?? '—'}</b></div>
      </div>
      <div className="iv-xp">
        <span>EXP {fmt(me.xp || 0)} / {fmt(me.xpSig || 0)}</span>
        <div className="xpb"><div style={{ width: pct + '%' }} /></div>
      </div>
      <div className="iv-recursos">
        <div className="iv-recurso oro" title="Monedas">
          <svg viewBox="0 0 24 24" {...trazo}><circle cx="12" cy="12" r="9" /><path d="M12 7 C15 9 15 13 12 17 C9 13 9 9 12 7Z" /></svg>
          <span>{fmt(me.monedas || 0)}</span>
        </div>
        {me.energia ? (
          <div className="iv-recurso" title="Energía">
            <svg viewBox="0 0 24 24" {...trazo}><path d="M13 3 L5 13.5 H11 L10 21 L19 10 H13 Z" /></svg>
            <span>{me.energia.n}/{me.energia.max}</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function Bolsa({ b, items }) {
  const usados = b.usados ?? items ?? 0;
  const cel = Math.min(24, Math.max(1, b.max));
  const llenas = Math.min(cel, Math.round(usados / b.max * cel));
  const casi = usados >= b.max * 0.9;
  return (
    <div className={'iv-bolsa' + (casi ? ' lleno' : '')}>
      <div className="iv-bolsa-t">
        <span>Bolsa</span>
        <b>{usados}<i> / {b.max}</i></b>
      </div>
      <div className="iv-pips" aria-hidden="true">
        {Array.from({ length: cel }, (_, i) => <i key={i} className={i < llenas ? 'on' : ''} style={{ animationDelay: i * 25 + 'ms' }} />)}
      </div>
    </div>
  );
}

export default function Inventario({ d, base }) {
  const me = useMe();
  const seccion = OPCIONES.some(o => o[0] === inventarioSeccion()) ? inventarioSeccion() : 'equipo';
  return (
    <div className="inventario-ui iv">
      {me ? (
        <Heroe me={me} />
      ) : (
        <header className="iv-cab"><h1 className="pag">RPG</h1></header>
      )}
      <div className="iv-tabs" role="tablist" aria-label="Sección del RPG">
        {OPCIONES.map(([k, n, ic]) => (
          <button key={k} type="button" role="tab" aria-selected={k === seccion} onClick={() => cambiarInventario(k)}>
            <svg viewBox="0 0 24 24" {...trazo}>{ic}</svg>
            <span>{n}</span>
          </button>
        ))}
      </div>
      <p className="iv-sub">{SUBTITULO[seccion]}</p>
      {seccion === 'equipo' && d.bolsa ? <Bolsa b={d.bolsa} items={d.items?.length} /> : null}
      <div className="inventario-contenido iv-cuerpo" key={seccion} role="tabpanel">
        {seccion === 'objetos' ? <Objetos d={d} base={base} /> : seccion === 'equipo' ? <Equipo d={d} base={base} /> : seccion === 'heroe' ? <PerfilHeroe d={d} base={base} /> : <Forja d={d} />}
      </div>
    </div>
  );
}
