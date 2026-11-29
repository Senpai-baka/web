import React from 'react';
import { fmt } from '../lib/format.js';
import { volverClan, irA, verJugador } from '../bridge/acciones.js';
import { Sec, Accion, Avatar } from './ui.jsx';

const MARCA = { lider: '👑 ', subadmin: '🛡️ ' };
const ROL = { lider: 'Líder', subadmin: 'Subadmin', miembro: 'Miembro' };

const Atras = () => (
  <button type="button" className="lg-atras" onClick={volverClan}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5 L8 12 L15 19" /></svg>
    Volver
  </button>
);

function Miembro({ m }) {
  const ver = m.pid ? () => verJugador(m.pid) : null;
  const clic = ver ? { role: 'button', tabIndex: 0, onClick: ver, onKeyDown: ev => { if (ev.key === 'Enter') ver(); }, style: { cursor: 'pointer' } } : {};
  return (
    <div className={'fil' + (m.yo ? ' yo' : '')} {...clic}>
      <Avatar r={{ yo: m.yo, nombre: m.alias, foto: m.foto, ref: m.ref }} />
      <div className="nom">
        <strong>{MARCA[m.rol] || ''}{m.alias}{m.yo ? ' (tú)' : ''}</strong>
        <span className="mut peq">{ROL[m.rol]}</span>
      </div>
    </div>
  );
}

export default function ClanPerfil({ d }) {
  const nota = d.mio ? null
    : !d.abierto ? 'Este clan solo acepta miembros por invitación.'
      : !d.sinClan ? 'Ya perteneces a un clan.'
        : d.lleno ? 'Este clan está lleno.' : null;

  return (
    <div className="cl cl-pub">
      <Atras />
      <div className="cl-clan">
        <div className="cl-estandarte" aria-hidden="true">
          <small>Nv</small>
          <b>{d.nivel}</b>
        </div>
        <Avatar r={{ cref: d.clave, foto: d.foto, nombre: d.nombre }} />
        <div className="cl-quien">
          <h2>{d.nombre}</h2>
          {d.lema ? <p className="cl-lema">{d.lema}</p> : null}
          {d.mio ? <span className="etiq">Tu clan</span> : null}
        </div>
      </div>
      <div className="cl-datos">
        <div><b>{d.miembros.length}/{d.cupo}</b><span>Miembros</span></div>
        <div><b>+{d.bono}%</b><span>Bono de ingresos</span></div>
        <div><b>{fmt(d.guerra.pts)}</b><span>{d.guerra.puesto ? 'Guerra · puesto ' + d.guerra.puesto : 'Puntos de guerra'}</span></div>
        <div><b>{d.abierto ? 'Abierto' : 'Cerrado'}</b><span>{d.abierto ? 'Entra sin invitación' : 'Solo por invitación'}</span></div>
      </div>

      {d.puedeUnirse && (
        <div className="bloque vidrio">
          <strong>Clan abierto</strong>
          <p className="mut peq">Puedes unirte sin invitación.</p>
          <div className="btns uno">
            <Accion ruta="/api/clan/unirse" cuerpo={{ clave: d.clave }} confirmar={`¿Unirte a ${d.nombre}?`}>Unirme al clan</Accion>
          </div>
        </div>
      )}
      {d.mio && (
        <div className="btns uno">
          <button type="button" className="mini" onClick={() => irA('clan')}>Ir a mi clan</button>
        </div>
      )}
      {nota ? <p className="mut peq" style={{ marginTop: 10 }}>{nota}</p> : null}

      <Sec k="cp-miembros" titulo="Miembros" extra={`${d.miembros.length}/${d.cupo}`}>
        <div className="lista">
          {d.miembros.map((m, i) => <Miembro key={i} m={m} />)}
        </div>
      </Sec>
    </div>
  );
}
