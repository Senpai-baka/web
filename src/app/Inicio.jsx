import React, { memo, useEffect, useRef, useState } from 'react';
import { fmt, dur } from '../lib/format.js';
import { ACC, ICONOS, ICONO_EXTRA } from '../core/datos.js';
import { e, useEstado } from '../core/estado.js';
import { useDeAhora } from '../core/reloj.js';
import { useMe } from '../bridge/store.js';
import { abrir, irGacha } from '../core/navegar.js';
import { jugar, tiempo, saltarAnimacion } from '../core/acciones.js';
import { estadoEventos } from '../core/eventos.js';
import Svg from './Svg.jsx';
import { Ava } from './Foto.jsx';
import { API } from '../lib/api.js';
import Decor from './Decor.jsx';
import EventoFranja from './EventoFranja.jsx';
import { NAVIDAD, BannerNavidad, Gorro, LucesAro, FranjaNavidad } from './Navidad.jsx';

const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CHISPAS = Array.from({ length: 8 }, (_, i) => i);

function Actuando({ a }) {
  return (
    <div className="act" aria-hidden="true">
      <div className="act-esc">
        <div className={'dib ' + a.fx}>
          <div className="chispas">{CHISPAS.map(i => <i key={i} style={{ '--a': i * 45 + 'deg', '--n': i }} />)}</div>
          <div className="ondas"><i /><i /></div>
          <span className="ic"><Svg html={ICONOS[a.ic]} /></span>
        </div>
      </div>
    </div>
  );
}

function Monedas({ valor }) {
  const [mostrado, setMostrado] = useState(valor);
  const [fx, setFx] = useState({ dir: '', n: 0 });
  const previo = useRef(null);
  useEffect(() => {
    const desde = previo.current;
    previo.current = valor;
    if (desde === null || desde === valor || reducir) {
      setMostrado(valor);
      return undefined;
    }
    let vivo = true;
    const t0 = performance.now();
    setFx(f => ({ dir: valor > desde ? 'sube' : 'baja', n: f.n + 1 }));
    const paso = t => {
      if (!vivo) return;
      const p = Math.min(1, (t - t0) / 700);
      const ease = 1 - Math.pow(1 - p, 3);
      setMostrado(Math.round(desde + (valor - desde) * ease));
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
    return () => { vivo = false; };
  }, [valor]);
  return (
    <div className={'pf-recurso bolsa ' + fx.dir} key={fx.n} title="Monedas">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7 C15 9 15 13 12 17 C9 13 9 9 12 7Z" />
      </svg>
      <span id="monedas">{fmt(mostrado)}</span>
    </div>
  );
}

function RestaClima({ fin }) {
  const texto = useDeAhora(ahora => dur((fin - ahora) / 1000));
  return <b id="cc-resta">{texto}</b>;
}

const RAYO = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M13 3 L5 13.5 H11 L10 21 L19 10 H13 Z" />
  </svg>
);
function contarListas(ahora) {
  let n = 0;
  for (const k in ACC) {
    if (e.tot[k] === undefined) continue;
    if (Math.ceil((e.fin[k] - ahora) / 1000) <= 0) n++;
  }
  return n + estadoEventos(ahora).listas;
}

function Listas({ ir }) {
  const n = useDeAhora(contarListas);
  const texto = n === 0 ? 'Nada listo todavía' : n === 1 ? '1 actividad lista' : n + ' actividades listas';
  return (
    <button className={'pf-cuad pf-listas' + (n ? ' hay' : '')} type="button" title={texto} aria-label={texto} onClick={ir}>
      {RAYO}
      {n > 0 && <b>{n}</b>}
    </button>
  );
}

function Banner({ v, navidad }) {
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
    <div className="pf-banner">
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
      {navidad && <BannerNavidad fondo={!v || fallo} />}
    </div>
  );
}

const Perfil = memo(function Perfil({ me, meT, irListas, navidad }) {
  const [nota, setNota] = useState(null);
  const alternar = k => setNota(n => (n === k ? null : k));
  const pct = me.xpSig ? Math.min(100, me.xp / me.xpSig * 100) : 0;
  return (
    <section className="pf" aria-label="Tu perfil">
      <Banner v={me.banner} navidad={navidad} />
      <div className="pf-in">
        <div className="pf-izq" role="button" tabIndex={0} aria-label="Ver mi ficha" onClick={() => abrir('ficha')} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir('ficha'); } }}>
          <div className="pf-ava" id="hero-ava">
            <Ava me={me} t={96} />
            {navidad && <LucesAro />}
            {navidad && <Gorro />}
            {me.prestigio ? <span className="pf-corona" title="Prestigio">★<b>{me.prestigio}</b></span> : null}
          </div>
          <h1 className="pf-nombre nombre-vivo" id="alias">{me.alias}</h1>
          {me.clase && <span className="pf-clase" id="nivel">{me.clase.nombre}</span>}
        </div>
        <div className="pf-der">
          <div className="pf-recursos">
            <Monedas valor={me.monedas} />
            {me.energia && <div className="pf-recurso" title="Energía">{RAYO}<span>{me.energia.n}/{me.energia.max}</span></div>}
          </div>
          <div className="pf-xp">
            <b className="pf-nv" title="Nivel">{me.nivel}</b>
            <div className="pf-xp-c">
              <span className="pf-xp-t" id="xp">EXP {fmt(me.xp)} / {fmt(me.xpSig)}</span>
              <div className="xpb"><div id="xpbar" style={{ width: pct + '%' }} /></div>
            </div>
          </div>
          <div className="pf-cuads">
            {me.clima && <button className={'pf-cuad' + (nota === 'clima' ? ' on' : '')} type="button" title={me.clima.nombre} aria-label={'Clima: ' + me.clima.nombre} aria-expanded={nota === 'clima'} onClick={() => alternar('clima')}>{me.clima.emoji}</button>}
            {me.clase && <button className={'pf-cuad' + (nota === 'clase' ? ' on' : '')} type="button" title={me.clase.nombre} aria-label={'Clase: ' + me.clase.nombre} aria-expanded={nota === 'clase'} onClick={() => alternar('clase')}>{me.clase.emoji}</button>}
            <Listas ir={irListas} />
          </div>
        </div>
      </div>
      {nota === 'clima' && me.clima && (
        <div className="pf-nota" role="status">
          <span className="em" aria-hidden="true">{me.clima.emoji}</span>
          <div>
            <strong>{me.clima.nombre + (me.clima.raro ? ' · raro' : '')}</strong>
            <p className="mut peq">{me.clima.desc}</p>
            <p className="peq">Cambia en <RestaClima fin={meT + me.clima.faltaS * 1000} />, luego {me.clima.siguiente.emoji + ' ' + me.clima.siguiente.nombre}</p>
          </div>
        </div>
      )}
      {nota === 'clase' && me.clase && (
        <div className="pf-nota" role="status">
          <span className="em" aria-hidden="true">{me.clase.emoji}</span>
          <div>
            <strong>{me.clase.nombre}</strong>
            <p className="mut peq">Tu clase actual{me.prestigio ? ' · Prestigio ' + me.prestigio : ''}</p>
          </div>
        </div>
      )}
    </section>
  );
});

function Aro({ k, icono, prog, tot, rest, lista }) {
  return (
    <div className="aro" style={prog ? undefined : { color: 'var(--z)' }}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle className="pista" cx="32" cy="32" r="29" />
        {prog && <circle className="prog" id={'r-' + k} cx="32" cy="32" r="29" style={{ strokeDashoffset: lista ? 182 : Math.round(182 * rest / tot) }} />}
      </svg>
      <Svg html={icono} />
    </div>
  );
}

function Mult({ k, mult }) {
  const m = mult ? mult[k] : undefined;
  if (m === undefined || m === null) return <span id={'m-' + k} />;
  return <span id={'m-' + k}><span className={'mx ' + (m > 1 ? 'up' : m < 1 ? 'down' : '')}>x{Number(m).toFixed(2)}</span></span>;
}

const Tarjeta = memo(function Tarjeta({ k, a, tot, mult, ancha }) {
  const fin = useEstado(s => s.fin[k]);
  const actuando = useEstado(s => s.anim === k);
  const rest = useDeAhora(ahora => Math.max(0, Math.ceil((fin - ahora) / 1000)));
  const lista = rest === 0;
  const aro = <Aro k={k} icono={ICONOS[a.ic]} prog tot={tot} rest={rest} lista={lista} />;
  const est = <p className="est"><i /><span id={'t-' + k}>{actuando ? a.v : lista ? 'Listo' : tiempo(rest)}</span></p>;
  const entra = k === 'minar';
  const irMina = () => abrir('mina');
  const boton = (
    <button className="accion" type="button" data-a={k} aria-disabled={String(!lista)} onClick={ev => { if (entra) ev.stopPropagation(); if (actuando) saltarAnimacion(); else jugar(k); }}>
      {actuando ? 'Saltar' : lista ? a.n : 'En espera'}
    </button>
  );
  const alEntrar = entra ? { onClick: irMina, style: { '--z': a.z, cursor: 'pointer' } } : { style: { '--z': a.z } };
  const accesoArte = entra ? { role: 'button', tabIndex: 0, 'aria-label': 'Abrir la mina automática', onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); irMina(); } } } : null;
  return (
    <div className={'zona' + (lista ? '' : ' espera') + (ancha ? ' ancha' : '') + (actuando ? ' actuando' : '')} id={'c-' + k} {...alEntrar}>
      <div className="arte" {...accesoArte}><Decor k={k} /><span className="zn">{a.l}</span>{aro}{actuando && <Actuando a={a} />}</div>
      <div className="zc">{est}<Mult k={k} mult={mult} />{boton}</div>
    </div>
  );
});

const Recompensa = memo(function Recompensa({ k, a, tot, mult }) {
  const fin = useEstado(s => s.fin[k]);
  const actuando = useEstado(s => s.anim === k);
  const rest = useDeAhora(ahora => Math.max(0, Math.ceil((fin - ahora) / 1000)));
  const lista = rest === 0;
  const frac = lista ? 0 : Math.min(1, rest / tot);
  const pct = Math.round((1 - frac) * 100);
  return (
    <div className={'rec ' + (lista ? 'lista' : 'espera') + (actuando ? ' actuando' : '')} id={'c-' + k} style={{ '--z': a.z }}>
      <div className="rec-arte">
        <Decor k={k} />
        <div className="rec-aro">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle className="pista" cx="32" cy="32" r="29" />
            <circle className="prog" id={'r-' + k} cx="32" cy="32" r="29" style={{ strokeDashoffset: Math.round(182 * frac) }} />
          </svg>
          <Svg html={ICONOS[a.ic]} />
        </div>
        {actuando && <Actuando a={a} />}
      </div>
      <div className="rec-cuerpo">
        <div className="rec-top">
          <div className="rec-nom"><h3>{a.t}</h3><Mult k={k} mult={mult} /></div>
          <span className="rec-est"><i />{actuando ? 'En curso' : lista ? 'Lista' : 'En espera'}</span>
        </div>
        <p className="rec-desc">{a.d}</p>
        <div className="rec-pie">
          <div className="rec-tiempo">
            <b id={'t-' + k}>{actuando ? a.v : lista ? 'Listo' : tiempo(rest)}</b>
            <span>{actuando ? 'Toca para saltar' : lista ? 'Disponible ahora' : 'para volver'}</span>
          </div>
          <button className="accion" type="button" data-a={k} aria-disabled={String(!lista)} onClick={() => (actuando ? saltarAnimacion() : jugar(k))}>{actuando ? 'Saltar' : a.n}</button>
        </div>
      </div>
      <div className="rec-barra" aria-hidden="true"><i style={{ width: pct + '%' }} /></div>
    </div>
  );
});

const T = {
  mazmorra: { k: 'mazmorra', z: '#9fb4c8', t: 'Mazmorra', d: 'Baja piso a piso, enfrenta jefes y consigue equipo.', b: 'Entrar', i: ICONOS.hunt },
  sala: { k: 'sala', z: '#d6a76a', t: 'Sala', d: 'Mazmorra en equipo, de 2 a 5 jugadores.', b: 'Jugar en equipo', i: ICONO_EXTRA.sala },
  raid: { k: 'raid', z: '#c9626f', t: 'Raid', d: 'Jefe mundial del grupo: todos atacan juntos y se reparten el botín.', b: 'Ver jefes', i: ICONOS.raid },
  encuentro: { k: 'encuentro', z: '#e8a58e', t: 'Encuentros', d: 'Algo se cruza en tu camino: decide bien y cobra premios.', b: 'Explorar', i: ICONOS.gacha },
  gacha: { k: 'gacha', z: '#b69be0', t: 'Gacha', d: 'Invoca y colecciona personajes de anime.', b: 'Invocar', i: ICONOS.gacha },
  clan: { k: 'clan', z: '#e0b96a', t: 'Clan', d: 'Funda o únete a un clan, comparte banco y gana guerras.', b: 'Ver clan', i: ICONOS.clan },
  mundial: { k: 'mundial', z: '#8fb4d6', t: 'Evento global', d: 'Aporta materiales a la meta común y gana cofres.', b: 'Participar', i: ICONOS.mundial },
  encargos: { k: 'encargos', z: '#8fc4ad', t: 'Encargos', d: 'Entrega materiales al pueblo y cobra monedas, XP y un cofre.', b: 'Ver encargos', i: ICONO_EXTRA.encargos },
  alquimia: { k: 'alquimia', z: '#8fc4ad', t: 'Alquimia', d: 'Prepara elixires y objetos en tus calderos.', b: 'Ir al laboratorio', i: ICONOS.alquimia }
};
const GRUPOS = [
  { id: 'aventura', t: 'Aventura', s: 'Mazmorras, jefes y encuentros', items: [T.mazmorra, T.sala, T.raid, T.encuentro] },
  { id: 'comunidad', t: 'Comunidad', s: 'Cartas, clan y metas compartidas', items: [T.gacha, T.clan, T.mundial] },
  { id: 'pueblo', t: 'Pueblo', s: 'Encargos y laboratorio', items: [T.encargos, T.alquimia] }
];

function vistaTile(x, ahora) {
  const ev = estadoEventos(ahora);
  let desc = x.d;
  let boton = x.b;
  let espera = false;
  if (x.k === 'raid' && ev.raid) {
    boton = ev.raid.n === 0 ? 'Ver jefes' : ev.raid.rest === 0 ? 'Atacar' : dur(ev.raid.rest);
    espera = !ev.raid.lista;
  }
  if (x.k === 'gacha' && ev.gacha) {
    const g = ev.gacha;
    const ab = g.ab;
    desc = g.pend ? 'Tienes una carta esperando. ¡Reclámala!' : ab.length ? ab[0].por + ' invocó a ' + ab[0].carta.nombre + '. ¡Reclámala!' : g.trato ? 'Te propusieron un cambio de cartas.' : x.d;
    boton = g.pend || ab.length ? 'Reclamar' : g.trato ? 'Ver trato' : g.rest === 0 ? 'Invocar' : dur(g.rest);
    espera = !g.lista;
  }
  return [desc, boton, espera ? '1' : ''].join('\u0001');
}

function Evento({ x, ancha, desc, boton, espera, ir }) {
  return (
    <div className={'ticket evento con-arte' + (espera ? ' espera' : '') + (ancha ? ' ancha' : '')} id={'c-' + x.k} style={{ '--z': x.z }}>
      <div className="arte"><Decor k={x.k} /><span className="zn">{x.t}</span><Aro icono={x.i} /></div>
      <div className="evc">
        <p className="mut peq" id={x.k === 'raid' ? 'p-raid' : x.k === 'gacha' ? 'p-gacha' : undefined}>{desc}</p>
        <button className="accion" type="button" id={x.k === 'raid' ? 'b-raid' : x.k === 'gacha' ? 'b-gacha' : undefined} onClick={ir}>{boton}</button>
      </div>
    </div>
  );
}

const irRaid = () => abrir('raid', true);

const TileVivo = memo(function TileVivo({ x, ancha }) {
  const [desc, boton, espera] = useDeAhora(ahora => vistaTile(x, ahora)).split('\u0001');
  return <Evento x={x} ancha={ancha} desc={desc} boton={boton} espera={!!espera} ir={x.k === 'raid' ? irRaid : irGacha} />;
});

const TileFijo = memo(function TileFijo({ x, ancha }) {
  return <Evento x={x} ancha={ancha} desc={x.d} boton={x.b} espera={false} ir={() => abrir(x.k)} />;
});

const Tile = ({ x, ancha }) => (x.k === 'raid' || x.k === 'gacha' ? <TileVivo x={x} ancha={ancha} /> : <TileFijo x={x} ancha={ancha} />);

const PESTANAS = [
  ['principal', 'Principal'],
  ['aventura', 'Aventura'],
  ['comunidad', 'Comunidad']
];
const GRUPOS_PESTANA = {
  aventura: [GRUPOS[0]],
  comunidad: [GRUPOS[1], GRUPOS[2]]
};
let pestanaGuardada = 'principal';

function Pestanas({ valor, cambiar }) {
  return (
    <div className="pf-tabs" role="tablist">
      {PESTANAS.map(([k, n]) => (
        <button key={k} type="button" role="tab" aria-selected={valor === k} onClick={() => cambiar(k)}>{n}</button>
      ))}
    </div>
  );
}

function Grupos({ lista }) {
  return lista.map((g, n) => (
    <section key={g.id} aria-label={g.t}>
      <div className={'grupo' + (n === 0 ? ' primero' : '')}><h2>{g.t}</h2><span className="mut peq">{g.s}</span></div>
      <div className="eventos">
        {g.items.map((x, i) => <Tile key={x.k} x={x} ancha={g.items.length % 2 === 1 && i === g.items.length - 1} />)}
      </div>
    </section>
  ));
}

export default function Inicio() {
  const me = useMe();
  const meT = useEstado(s => s.meT);
  const tot = useEstado(s => s.tot);
  const [pestana, setPestana] = useState(pestanaGuardada);
  const [anima, setAnima] = useState(false);
  const navidad = NAVIDAD;

  if (!me) return null;

  const cambiar = k => {
    pestanaGuardada = k;
    setAnima(true);
    setPestana(k);
  };
  const irListas = () => {
    cambiar('principal');
    setTimeout(() => {
      const el = document.getElementById('rejilla');
      if (el) el.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'start' });
    }, 60);
  };

  const visibles = Object.keys(ACC).filter(k => ACC[k].g === 'r' && tot[k] !== undefined);
  const recompensas = Object.keys(ACC).filter(k => ACC[k].g === 'c' && tot[k] !== undefined);
  const ultima = visibles.length % 2 ? visibles[visibles.length - 1] : null;
  const mult = me.clima ? me.clima.mult : {};
  const tarjeta = k => <Tarjeta key={k} k={k} a={ACC[k]} tot={tot[k]} mult={mult} ancha={k === ultima} />;
  const recompensa = k => <Recompensa key={k} k={k} a={ACC[k]} tot={tot[k]} mult={mult} />;

  return (
    <>
      <Perfil me={me} meT={meT} irListas={irListas} navidad={navidad} />
      <EventoFranja me={me} meT={meT} />
      {navidad && <FranjaNavidad />}
      <Pestanas valor={pestana} cambiar={cambiar} />
      <div className={'pf-cuerpo' + (anima ? ' anima' : '')} key={pestana} role="tabpanel">
        {pestana === 'principal' ? (
          <>
            <div className="grupo"><h2>Recolectar</h2><span className="mut peq">Cada actividad tiene su espera</span></div>
            <div className="rejilla" id="rejilla">{visibles.map(tarjeta)}</div>
            <div className="grupo"><h2>Recompensas</h2><span className="mut peq">Una vez cada cierto tiempo</span></div>
            <div id="recompensas">{recompensas.map(recompensa)}</div>
          </>
        ) : (
          <Grupos lista={GRUPOS_PESTANA[pestana]} />
        )}
      </div>
    </>
  );
}
