import React, { useState } from 'react';
import { fmt } from '../../lib/format.js';
import { Accion, Campo, Countdown, Barra, Vacio } from '../ui.jsx';
import { Seccion, Grupo } from './comun.jsx';

function Resumen({ d, cant, setCant }) {
  return (
    <div className="bloque vidrio">
      <div className="ci-fila">
        <div>
          <span className="ci-et">Precio del boleto</span>
          <span className="ci-num oro">{fmt(d.precio)}</span>
        </div>
        <div className="ci-lado">Cartera<b>{fmt(d.cartera)}</b></div>
      </div>
      <Campo valor={cant} onCambio={setCant} ph={'Boletos (1 a ' + d.maxBoletos + ')'} />
      <span className="mut peq">
        Hasta {d.maxBoletos} boletos por sorteo en cada grupo. Un solo ganador se lleva el bote y la casa retiene el {d.comision}%.
        Se necesitan al menos {d.minParticipantes} participantes; si no, se devuelven los boletos. Cada sorteo dura {d.duracionH} h desde el primer boleto.
      </span>
    </div>
  );
}

function Sorteo({ g, d, base, cant }) {
  const n = Math.floor(Number(cant));
  const libres = d.maxBoletos - g.mios;
  const costo = (n > 0 ? n : 0) * d.precio;
  const motivo = !(n >= 1) ? 'Indica cuántos boletos quieres.'
    : libres < 1 ? 'Ya tienes el máximo de ' + d.maxBoletos + ' boletos en este sorteo.'
      : n > libres ? 'Solo puedes comprar ' + libres + ' boleto' + (libres === 1 ? '' : 's') + ' más.'
        : costo > d.cartera ? 'No te alcanza con la cartera.' : '';
  return (
    <div className="bloque vidrio">
      <div className="ci-juego"><h3>{g.nombre}</h3><span className="ci-pago">{g.activo ? 'Sorteo activo' : 'Sin sorteo'}</span></div>
      {g.activo ? (
        <>
          <div className="ci-fila">
            <div>
              <span className="ci-et">Bote</span>
              <span className="ci-num oro">{fmt(g.premio)}</span>
            </div>
            <div className="ci-lado">Cierra en<Countdown fin={base + g.restaS * 1000} /></div>
          </div>
          <Barra valor={g.mios} max={d.maxBoletos} />
          <div className="ci-meta"><span>Tus boletos</span><b>{g.mios} de {d.maxBoletos} · {g.prob}% de ganar</b></div>
          <div className="ci-meta"><span>En juego</span><b>{g.boletos} boletos · {g.participantes} {g.participantes === 1 ? 'persona' : 'personas'}</b></div>
        </>
      ) : (
        <span className="mut peq">Nadie compró boletos todavía. Tu primer boleto abre un sorteo de {d.duracionH} horas.</span>
      )}
      <Accion
        cls="pri"
        ruta="/api/loteria/comprar"
        cuerpo={{ grupo: g.grupo, cantidad: n }}
        motivo={motivo}
        confirmar={'¿Comprar ' + n + ' boleto' + (n === 1 ? '' : 's') + ' por ' + fmt(costo) + ' en ' + g.nombre + '?'}
      >Comprar · {fmt(costo)}</Accion>
    </div>
  );
}

export default function Loteria({ d, base }) {
  const [cant, setCant] = useState('1');
  if (!d || !Array.isArray(d.grupos)) return <Seccion><Vacio>No pude cargar los sorteos de tus grupos.</Vacio></Seccion>;
  return (
    <Seccion>
      <Resumen d={d} cant={cant} setCant={setCant} />
      {d.grupos.length > 0 ? (
        <Grupo titulo="Sorteos de tus grupos" extra={d.activos + (d.activos === 1 ? ' activo' : ' activos')}>
          {d.grupos.map(g => <Sorteo key={g.grupo} g={g} d={d} base={base} cant={cant} />)}
          {d.totalGrupos > d.grupos.length && <span className="mut peq">Mostrando {d.grupos.length} de {d.totalGrupos} grupos.</span>}
        </Grupo>
      ) : (
        <Vacio>No encontré grupos donde estemos juntos el bot y tú.</Vacio>
      )}
    </Seccion>
  );
}
