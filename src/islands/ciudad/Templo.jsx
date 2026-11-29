import React from 'react';
import { fmt, dur } from '../../lib/format.js';
import { Accion, Slot, Countdown, Vacio } from '../ui.jsx';
import { NEUTRO, ORO } from '../rareza.js';
import { Seccion, Grupo } from './comun.jsx';

function Resumen({ d }) {
  return (
    <div className="bloque vidrio">
      <div className="ci-fila">
        <div>
          <span className="ci-et">Patrimonio</span>
          <span className="ci-num oro">{fmt(d.patrimonio)}</span>
        </div>
        <div className="ci-lado">Cartera<b>{fmt(d.cartera)}</b></div>
      </div>
      <span className="mut peq">
        Las bendiciones se pagan con la cartera y su precio crece con tu patrimonio (cartera y banco).
        Puedes renovar una cuando le quede menos del {d.renovarPct}% de su duración.
      </span>
    </div>
  );
}

function Bendicion({ b, base }) {
  const activa = b.restaS > 0;
  const motivo = !b.renovable ? 'Ya está activa. Podrás renovarla cuando le quede poco.' : !b.puede ? 'No te alcanza con la cartera.' : '';
  return (
    <div className="ci-fil">
      <Slot emoji={b.emoji} color={activa ? ORO : NEUTRO} />
      <div className="info">
        <strong>{b.nombre}</strong>
        <span className="mut peq">
          {b.desc} · Dura {dur(b.duracionS)}
          {activa ? <> · Activa <Countdown fin={base + b.restaS * 1000} /></> : null}
        </span>
      </div>
      <Accion
        cls="pri"
        ruta="/api/templo/comprar"
        cuerpo={{ clave: b.clave }}
        motivo={motivo}
        confirmar={'¿Pagar ' + fmt(b.precio) + ' monedas por la bendición ' + b.nombre + '?'}
      >
        {activa ? 'Renovar' : 'Pedir'}<small>{fmt(b.precio)}</small>
      </Accion>
    </div>
  );
}

export default function Templo({ d, base }) {
  if (!d || !Array.isArray(d.bendiciones) || !d.bendiciones.length) return <Seccion><Vacio>El templo no tiene bendiciones por ahora.</Vacio></Seccion>;
  const activas = d.bendiciones.filter(b => b.restaS > 0).length;
  return (
    <Seccion>
      <Resumen d={d} />
      <Grupo titulo="Bendiciones" extra={activas + (activas === 1 ? ' activa' : ' activas')}>
        <div className="bloque vidrio ci-lista">
          {d.bendiciones.map(b => <Bendicion key={b.clave} b={b} base={base} />)}
        </div>
      </Grupo>
    </Seccion>
  );
}
