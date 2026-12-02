import React, { useState } from 'react';
import { dur, fmt } from '../lib/format.js';
import { Accion, Barra, Countdown, Seg, Slot, Vacio, useAhora } from './ui.jsx';
import { NEUTRO, ORO } from './rareza.js';
import { Seccion, Grupo } from './ciudad/comun.jsx';
import Cabeza from './Cabeza.jsx';

const EPS = 1e-9;
const num = v => (Number.isInteger(Number(v)) ? fmt(v) : Number(v).toLocaleString('es-MX', { maximumFractionDigits: 1 }));
const entero = v => Math.floor(v + EPS);
const horas = h => (h >= 24 && h % 24 === 0 ? h / 24 + (h === 24 ? ' día' : ' días') : h + ' h');

function estado(m, capHoras, base, ahora) {
  const renta = m.modo === 'renta';
  const trans = Math.max(0, (ahora - base) / 1000);
  const resta = renta ? m.venceS - trans : Infinity;
  const activo = resta > 0;
  const tope = m.tasa * capHoras;
  const horasProd = (renta ? Math.min(trans, Math.max(0, m.venceS)) : trans) / 3600;
  const valor = Math.min(m.pendiente + m.tasa * horasProd, tope);
  const llena = valor >= tope - EPS;
  const prod = activo && !llena && m.tasa > 0;
  const frac = valor - entero(valor);
  const sig = prod ? ((1 - frac) / m.tasa) * 3600 : 0;
  return { renta, resta, activo, tope, valor, llena, prod, sig: sig > 0 && sig <= resta ? sig : 0 };
}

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

const Chispa = ({ x, y, t, d, c }) => (
  <circle cx={x} cy={y} r="1.6" fill={c} className="dv dv-rise" style={{ '--t': t + 's', '--d': d + 's', '--o': 0.9 }} />
);

const Brillo = ({ x, y, d, t }) => (
  <path d={`M${x} ${y - 5}V${y + 5}M${x - 5} ${y}H${x + 5}`} stroke="#e3f2ff" strokeWidth="1.2" strokeLinecap="round" fill="none" className="dv dv-glint" style={{ '--t': t + 's', '--d': d + 's' }} />
);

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
      <radialGradient id="mn-lampara">
        <stop offset="0" stopColor="#ffb25a" stopOpacity=".55" />
        <stop offset="1" stopColor="#ffb25a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="110" fill="url(#mn-fondo)" />
    <path d="M0 110V72L48 46L96 66L160 30L230 64L290 40L352 68L400 50V110Z" fill="#1b1442" />
    <rect width="400" height="6" fill="#0d0a1a" />
    <g>
      <path d="M150 6V18M290 6V14" stroke="#3a3158" strokeWidth="1.5" />
      <circle cx="150" cy="22" r="14" fill="url(#mn-lampara)" className="dv dv-flick" style={{ '--t': '3.2s', '--d': '0s' }} />
      <circle cx="150" cy="20" r="3" fill="#ffd89a" />
      <circle cx="290" cy="18" r="12" fill="url(#mn-lampara)" className="dv dv-flick" style={{ '--t': '2.6s', '--d': '-1s' }} />
      <circle cx="290" cy="16" r="2.6" fill="#ffd89a" />
    </g>
    <circle cx="330" cy="78" r="34" fill="url(#mn-luz)" className="dv dv-pulse" style={{ '--t': '3s', '--d': '0s' }} />
    <g fill="#9fd0ff">
      <path d="M318 98 L324 70 L332 98Z" opacity=".9" />
      <path d="M330 98 L340 58 L350 98Z" />
      <path d="M346 98 L352 76 L360 98Z" opacity=".8" />
    </g>
    <path d="M340 58 L343 78 L340 98 L337 78Z" fill="#e3f2ff" opacity=".7" />
    <Brillo x={340} y={62} d={0} t={2.6} />
    <Brillo x={322} y={76} d={-1.2} t={3.1} />
    <Brillo x={354} y={82} d={-2} t={2.8} />
    <rect y="96" width="400" height="14" fill="#0d0a1a" />
    <g stroke="#3a3158" strokeWidth="2">
      <path d="M0 100 H400" />
      <path d="M12 96 V110 M52 96 V110 M92 96 V110 M132 96 V110 M172 96 V110 M212 96 V110 M252 96 V110 M292 96 V110 M332 96 V110 M372 96 V110" opacity=".6" />
    </g>
    <g className="mn-vagon">
      <path d="M0 80 H28 L25 94 H3Z" fill="#4a4070" stroke="#6b5f9a" strokeWidth="1.2" />
      <path d="M4 80 L9 72 L14 80 L19 70 L24 80Z" fill="#9fd0ff" />
      <circle cx="8" cy="97" r="3.2" fill="#c3bbdc" />
      <circle cx="21" cy="97" r="3.2" fill="#c3bbdc" />
    </g>
    <g>
      <g className="dv dv-bob" style={{ '--t': '1.4s', '--d': '0s' }}>
        <rect x="58" y="62" width="58" height="34" rx="6" fill="#3a3158" stroke="#6b5f9a" strokeWidth="1.5" />
        <rect x="64" y="56" width="22" height="8" rx="2" fill="#4a4070" />
        <Engranaje cx={87} cy={79} r={10} t={6} />
        <circle cx="70" cy="68" r="2" fill="#ffb25a" className="dv dv-pulse" style={{ '--t': '2s', '--d': '0s' }} />
      </g>
      <path className="mn-vibra" d="M116 70 L140 79 L116 88Z" fill="#c3bbdc" />
      <Chispa x={144} y={79} t={1.1} d={0} c="#ffd89a" />
      <Chispa x={142} y={76} t={1.4} d={-0.5} c="#bfe0ff" />
      <Chispa x={145} y={82} t={1.2} d={-0.9} c="#ffb25a" />
    </g>
    <g>
      <g className="dv dv-bob" style={{ '--t': '1.7s', '--d': '-0.6s' }}>
        <rect x="176" y="68" width="48" height="28" rx="6" fill="#3a3158" stroke="#6b5f9a" strokeWidth="1.5" />
        <rect x="182" y="62" width="18" height="8" rx="2" fill="#4a4070" />
        <Engranaje cx={200} cy={82} r={8} t={5} inv />
        <circle cx="184" cy="74" r="2" fill="#91d6bd" className="dv dv-pulse" style={{ '--t': '2.4s', '--d': '-1s' }} />
      </g>
      <path className="mn-vibra" d="M224 75 L244 82 L224 89Z" fill="#c3bbdc" />
      <Chispa x={248} y={82} t={1.2} d={-0.3} c="#ffd89a" />
      <Chispa x={246} y={79} t={1.5} d={-0.8} c="#bfe0ff" />
    </g>
  </svg>
);

function Cobro({ listo, tasa, tope, pendiente, sig, hayPropias, hayLlena }) {
  const motivo = !hayPropias ? 'Todavía no tienes máquinas.' : listo < 1 ? 'Todavía no han producido nada.' : '';
  const llenas = hayPropias && pendiente >= tope - 0.001;
  return (
    <div className="bloque vidrio mn-cobro">
      <div className="ci-fila">
        <div>
          <span className="ci-et">Listo para cobrar</span>
          <span className="ci-num mn-pop" key={listo}>{fmt(listo)}</span>
        </div>
        <div className="ci-lado">Drops por hora<b>{num(tasa)}</b></div>
      </div>
      {hayPropias && <Barra valor={pendiente} max={tope} cls={llenas ? 'nar' : 'mn-vivo'} />}
      {sig > 0 && <div className="ci-meta"><span>Siguiente drop en</span><b>{dur(sig)}</b></div>}
      <span className="mut peq">
        {hayLlena ? 'Hay máquinas llenas: cobra para que sigan produciendo.' : 'Las máquinas acumulan drops mientras no estás. Cobra cuando quieras.'}
      </span>
      <Accion cls={listo >= 1 ? 'pri mn-listo' : 'pri'} ruta="/api/mina/cobrar" motivo={motivo}>
        {listo >= 1 ? 'Cobrar ' + fmt(listo) + (listo === 1 ? ' drop' : ' drops') : 'Cobrar drops'}
      </Accion>
    </div>
  );
}

function Propia({ m, e, base, cartera, i }) {
  const [clase, texto] = !e.renta
    ? ['etiq', 'Tuya']
    : !e.activo ? ['etiq nar', 'Vencida']
      : e.resta < 3600 ? ['etiq nar mn-late', 'Por vencer']
        : ['etiq nar', 'Rentada'];
  const [claseEst, textoEst] = !e.activo
    ? ['alto', 'Renta vencida']
    : e.llena ? ['lleno', 'Llena · cobra para seguir']
      : ['', 'Produciendo · ' + num(m.tasa) + ' por hora'];
  return (
    <div className="bloque vidrio mn-maq" style={{ '--i': i }}>
      <div className="ci-fil">
        <Slot emoji={m.emoji} color={e.renta ? NEUTRO : ORO} />
        <div className="info">
          <strong>{m.nombre}</strong>
          <span className={'mn-estado ' + claseEst}><i />{textoEst}</span>
        </div>
        <span className={clase}>{texto}</span>
      </div>
      <Barra valor={e.valor} max={e.tope} cls={e.llena ? 'nar' : e.prod ? 'mn-vivo' : ''} />
      <div className="ci-meta"><span>Acumulado</span><b>{fmt(entero(e.valor))} / {num(e.tope)}</b></div>
      {e.sig > 0 && <div className="ci-meta"><span>Siguiente drop en</span><b>{dur(e.sig)}</b></div>}
      {e.renta && e.activo && <div className="ci-meta"><span>La renta vence en</span><Countdown fin={base + m.venceS * 1000} /></div>}
      {e.renta && m.renovar && (
        <Accion ruta="/api/mina/renovar" cuerpo={{ id: m.id }} motivo={cartera < m.renovar.precio && 'Te faltan monedas.'}>
          Renovar {horas(m.renovar.horas)}<small>{fmt(m.renovar.precio)}</small>
        </Accion>
      )}
    </div>
  );
}

function Opcion({ x, modo, cartera, lleno, i }) {
  const o = x[modo];
  const renta = modo === 'renta';
  const motivo = lleno ? 'No tienes espacio para más máquinas.' : cartera < o.precio ? 'Te faltan monedas.' : '';
  return (
    <div className="ci-fil mn-op" style={{ '--i': i }}>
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
  const ahora = useAhora();
  const propias = d.propias || [];
  const catalogo = (d.catalogo || []).filter(x => x[modo]);
  const lleno = d.usados >= d.max;
  const est = propias.map(m => estado(m, d.capHoras, base, ahora));
  const pendiente = est.reduce((s, e) => s + e.valor, 0);
  const tope = est.reduce((s, e) => s + e.tope, 0);
  const tasa = propias.reduce((s, m, i) => s + (est[i].prod ? m.tasa : 0), 0);
  const sigs = est.filter(e => e.sig > 0).map(e => e.sig);
  const sig = sigs.length ? Math.min(...sigs) : 0;
  const listo = entero(pendiente);
  return (
    <div className="lg mn" style={{ '--ac': NEUTRO }}>
      <Cabeza
        titulo="Mina automática"
        sub="Compra o renta máquinas que extraen por ti, con pocos drops por hora."
        arte={ARTE}
        cifras={[['Monedas', fmt(d.cartera)], ['Drops/h', num(tasa)], ['Máquinas', d.usados + '/' + d.max]]}
      />
      <Seccion>
        <Cobro listo={listo} tasa={tasa} tope={tope} pendiente={pendiente} sig={sig} hayPropias={propias.length > 0} hayLlena={est.some(e => e.llena)} />
        <Grupo titulo="Tus máquinas" extra={d.usados + ' de ' + d.max}>
          {propias.length
            ? propias.map((m, i) => <Propia key={m.id} m={m} e={est[i]} base={base} cartera={d.cartera} i={i} />)
            : <Vacio>Aún no tienes máquinas. Elige una abajo y empieza a acumular drops.</Vacio>}
        </Grupo>
        <Grupo titulo="Máquinas disponibles" extra={lleno ? 'Sin espacio' : undefined}>
          <Seg aria="Cómo conseguir la máquina" opciones={[['compra', 'Comprar'], ['renta', 'Rentar']]} valor={modo} onCambio={setModo} />
          <p className="mut peq">
            {modo === 'compra' ? 'Son tuyas para siempre y producen más.' : 'Producen menos y se detienen cuando vence la renta.'}
          </p>
          {catalogo.length
            ? (
              <div className="bloque vidrio ci-lista" key={modo}>
                {catalogo.map((x, i) => <Opcion key={x.clave} x={x} modo={modo} cartera={d.cartera} lleno={lleno} i={i} />)}
              </div>
            )
            : <Vacio>{modo === 'compra' ? 'Por ahora no hay máquinas a la venta.' : 'Por ahora no hay máquinas para rentar.'}</Vacio>}
        </Grupo>
      </Seccion>
    </div>
  );
}
