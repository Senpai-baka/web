import React, { useState } from 'react';
import { fmt } from '../lib/format.js';
import { Accion, Barra, Countdown, Seg, Slot, Vacio } from './ui.jsx';
import { NEUTRO, ORO } from './rareza.js';
import { Seccion, Grupo } from './ciudad/comun.jsx';
import Cabeza from './Cabeza.jsx';

const num = v => (Number.isInteger(Number(v)) ? fmt(v) : Number(v).toLocaleString('es-MX', { maximumFractionDigits: 1 }));
const horas = h => (h >= 24 && h % 24 === 0 ? h / 24 + (h === 24 ? ' día' : ' días') : h + ' h');

const Engranaje = ({ cx, cy, r, t, inv }) => {
  const diente = (2 * Math.PI * r) / 12;
  return (
    <g className={'dv ' + (inv ? 'dv-spinr' : 'dv-spin')} style={{ '--t': t + 's', '--d': '0s', animationTimingFunction: 'linear' }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#c3bbdc" strokeOpacity=".6" strokeWidth={r * 0.4} strokeDasharray={`${diente * 0.55} ${diente * 0.45}`} />
      <circle cx={cx} cy={cy} r={r * 0.62} fill="#c3bbdc" fillOpacity=".3" />
      <circle cx={cx} cy={cy} r={r * 0.28} fill="#1a1522" />
    </g>
  );
};

const ARTE = (
  <svg viewBox="0 0 400 110" preserveAspectRatio="xMidYMax slice">
    <defs>
      <linearGradient id="mn-fondo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2f2850" />
        <stop offset="1" stopColor="#141019" />
      </linearGradient>
      <radialGradient id="mn-luz">
        <stop offset="0" stopColor="#bfe0ff" stopOpacity=".5" />
        <stop offset="1" stopColor="#bfe0ff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="110" fill="url(#mn-fondo)" />
    <path d="M0 110V72L48 46L96 66L160 30L230 64L290 40L352 68L400 50V110Z" fill="#1b1442" />
    <rect width="400" height="6" fill="#0d0a1a" />
    <circle cx="330" cy="78" r="34" fill="url(#mn-luz)" className="dv dv-pulse" style={{ '--t': '3s', '--d': '0s' }} />
    <g fill="#9fd0ff">
      <path d="M318 98 L324 70 L332 98Z" opacity=".9" />
      <path d="M330 98 L340 58 L350 98Z" />
      <path d="M346 98 L352 76 L360 98Z" opacity=".8" />
    </g>
    <g fill="#e3f2ff" opacity=".7">
      <path d="M340 58 L343 78 L340 98 L337 78Z" />
    </g>
    <rect y="96" width="400" height="14" fill="#0d0a1a" />
    <g stroke="#3a3158" strokeWidth="2">
      <path d="M0 100 H400" />
      <path d="M12 96 V110 M52 96 V110 M92 96 V110 M132 96 V110 M172 96 V110 M212 96 V110 M252 96 V110 M292 96 V110 M332 96 V110 M372 96 V110" opacity=".6" />
    </g>
    <g>
      <rect x="58" y="62" width="58" height="34" rx="6" fill="#3a3158" stroke="#6b5f9a" strokeWidth="1.5" />
      <rect x="64" y="56" width="22" height="8" rx="2" fill="#4a4070" />
      <path d="M116 70 L140 79 L116 88Z" fill="#c3bbdc" />
      <Engranaje cx={87} cy={79} r={10} t={6} />
      <circle cx="70" cy="68" r="2" fill="#ffb25a" className="dv dv-pulse" style={{ '--t': '2s', '--d': '0s' }} />
    </g>
    <g>
      <rect x="176" y="68" width="48" height="28" rx="6" fill="#3a3158" stroke="#6b5f9a" strokeWidth="1.5" />
      <rect x="182" y="62" width="18" height="8" rx="2" fill="#4a4070" />
      <path d="M224 75 L244 82 L224 89Z" fill="#c3bbdc" />
      <Engranaje cx={200} cy={82} r={8} t={5} inv />
      <circle cx="184" cy="74" r="2" fill="#91d6bd" className="dv dv-pulse" style={{ '--t': '2.4s', '--d': '-1s' }} />
    </g>
  </svg>
);

function Cobro({ d, propias }) {
  const tope = d.tasaTotal * d.capHoras;
  const motivo = !propias.length ? 'Todavía no tienes máquinas.' : d.pendienteTotal < 1 ? 'Todavía no han producido nada.' : '';
  return (
    <div className="bloque vidrio">
      <div className="ci-fila">
        <div>
          <span className="ci-et">Listo para cobrar</span>
          <span className="ci-num">{num(d.pendienteTotal)}</span>
        </div>
        <div className="ci-lado">Drops por hora<b>{num(d.tasaTotal)}</b></div>
      </div>
      {propias.length > 0 && <Barra valor={d.pendienteTotal} max={tope} />}
      <span className="mut peq">Las máquinas acumulan hasta {d.capHoras} horas de drops. Cobra antes de que se llenen.</span>
      <Accion cls="pri" ruta="/api/mina/cobrar" motivo={motivo}>Cobrar drops · {num(d.pendienteTotal)}</Accion>
    </div>
  );
}

function Propia({ m, capHoras, base, cartera }) {
  const renta = m.modo === 'renta';
  const renovar = renta && m.renovar;
  return (
    <div className="bloque vidrio">
      <div className="ci-fil">
        <Slot emoji={m.emoji} color={renta ? NEUTRO : ORO} />
        <div className="info">
          <strong>{m.nombre}</strong>
          <span className="mut peq">{num(m.tasa)} drops por hora</span>
        </div>
        <span className={renta ? 'etiq nar' : 'etiq'}>{renta ? 'Rentada' : 'Tuya'}</span>
      </div>
      <Barra valor={m.pendiente} max={m.tasa * capHoras} />
      <div className="ci-meta"><span>Acumulado</span><b>{num(m.pendiente)}</b></div>
      {renta && <div className="ci-meta"><span>La renta vence en</span><Countdown fin={base + m.venceS * 1000} /></div>}
      {renovar && (
        <Accion ruta="/api/mina/renovar" cuerpo={{ id: m.id }} motivo={cartera < m.renovar.precio && 'Te faltan monedas.'}>
          Renovar {horas(m.renovar.horas)}<small>{fmt(m.renovar.precio)}</small>
        </Accion>
      )}
    </div>
  );
}

function Opcion({ x, modo, cartera, lleno }) {
  const o = x[modo];
  const renta = modo === 'renta';
  const motivo = lleno ? 'No tienes espacio para más máquinas.' : cartera < o.precio ? 'Te faltan monedas.' : '';
  return (
    <div className="ci-fil">
      <Slot emoji={x.emoji} color={motivo ? NEUTRO : ORO} />
      <div className="info">
        <strong>{x.nombre}</strong>
        <span className="mut peq">{num(o.tasa)} drops por hora{renta ? ' · ' + horas(o.horas) : ''}</span>
      </div>
      <Accion cls="pri" ruta={renta ? '/api/mina/rentar' : '/api/mina/comprar'} cuerpo={{ clave: x.clave }} motivo={motivo}>
        {renta ? 'Rentar' : 'Comprar'}<small>{fmt(o.precio)}</small>
      </Accion>
    </div>
  );
}

export default function Mina({ d, base }) {
  const [modo, setModo] = useState('compra');
  const propias = d.propias || [];
  const catalogo = (d.catalogo || []).filter(x => x[modo]);
  const lleno = d.usados >= d.max;
  return (
    <div className="lg mn" style={{ '--ac': NEUTRO }}>
      <Cabeza
        titulo="Mina automática"
        sub="Compra o renta máquinas que extraen por ti, con pocos drops por hora."
        arte={ARTE}
        cifras={[['Monedas', fmt(d.cartera)], ['Drops/h', num(d.tasaTotal)], ['Máquinas', d.usados + '/' + d.max]]}
      />
      <Seccion>
        <Cobro d={d} propias={propias} />
        {propias.length > 0 && (
          <Grupo titulo="Tus máquinas" extra={d.usados + ' de ' + d.max}>
            {propias.map(m => <Propia key={m.id} m={m} capHoras={d.capHoras} base={base} cartera={d.cartera} />)}
          </Grupo>
        )}
        <Grupo titulo="Máquinas disponibles" extra={lleno ? 'Sin espacio' : undefined}>
          <Seg aria="Cómo conseguir la máquina" opciones={[['compra', 'Comprar'], ['renta', 'Rentar']]} valor={modo} onCambio={setModo} />
          <p className="mut peq">
            {modo === 'compra' ? 'Son tuyas para siempre y producen más.' : 'Producen menos y se detienen cuando vence la renta.'}
          </p>
          {catalogo.length
            ? (
              <div className="bloque vidrio ci-lista">
                {catalogo.map(x => <Opcion key={x.clave} x={x} modo={modo} cartera={d.cartera} lleno={lleno} />)}
              </div>
            )
            : <Vacio>{modo === 'compra' ? 'Por ahora no hay máquinas a la venta.' : 'Por ahora no hay máquinas para rentar.'}</Vacio>}
        </Grupo>
      </Seccion>
    </div>
  );
}
