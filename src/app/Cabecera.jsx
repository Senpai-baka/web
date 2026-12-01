import React from 'react';
import { useEstado } from '../core/estado.js';
import { irAjustes } from '../core/navegar.js';
import { alternarAvisos, avisosActivos, avisosDisponibles } from '../core/avisos.js';
import { NAVIDAD, Gorro, Guirnalda } from './Navidad.jsx';

const CAMPANA = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 17 V11 A6 6 0 0 1 18 11 V17 L20 19 H4 Z" />
    <path d="M10 21 H14" />
  </svg>
);

const AJUSTES = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

function Campana() {
  useEstado(s => s.avisosOn);
  if (!avisosDisponibles()) return null;
  const on = avisosActivos();
  return (
    <button className="ico" id="campana" type="button" aria-pressed={on} aria-label={on ? 'Desactivar avisos' : 'Activar avisos'} title={on ? 'Avisos activados' : 'Activar avisos'} onClick={alternarAvisos}>
      {CAMPANA}
    </button>
  );
}

export default function Cabecera({ panel, fino, oculta }) {
  if (oculta) return null;
  return (
    <header className={fino ? 'top fino' : 'top'}>
      <a className="logo" href="/" aria-label="Isla">
        <img src="/logo-favicon.png?v=3" alt="" width="44" height="44" />
        {NAVIDAD && <Gorro className="nv-gorro-logo" />}
        <span className="marca">Isla</span>
      </a>
      <div className="der-top" id="top-der" hidden={!panel}>
        <Campana />
        <button className="ico" id="top-ajustes" type="button" aria-label="Ajustes y perfil" title="Ajustes y perfil" onClick={irAjustes}>
          {AJUSTES}
        </button>
      </div>
      {NAVIDAD && !fino && <Guirnalda className="nv-top" />}
    </header>
  );
}
