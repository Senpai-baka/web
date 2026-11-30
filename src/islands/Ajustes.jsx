import React, { useState } from 'react';
import { ajusteSeccion, ajusteIr, cerrarAjustes, cerrarSesion } from '../bridge/acciones.js';
import FotoPerfil from './FotoPerfil.jsx';
import NombrePerfil from './NombrePerfil.jsx';
import BannerPerfil from './BannerPerfil.jsx';
import AvisosPerfil from './AvisosPerfil.jsx';

const Trazo = ({ clase, children }) => (
  <svg className={clase} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const IC_FOTO = (
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="10" r="3" />
    <path d="M6.5 18 C8 15.5 10 15 12 15 S16 15.5 17.5 18" />
  </>
);
const IC_NOMBRE = (
  <>
    <path d="M4 20 H8 L19 9 A2.1 2.1 0 0 0 16 6 L5 17 Z" />
    <path d="M14.5 7.5 L17.5 10.5" />
  </>
);
const IC_BANNER = (
  <>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="M4 17 L9.5 12.5 L13 15.5 L16 13 L20 17" />
  </>
);
const IC_AVISOS = (
  <>
    <path d="M6 17 V11 A6 6 0 0 1 18 11 V17 L20 19 H4 Z" />
    <path d="M10 21 H14" />
  </>
);
const IC_SALIR = (
  <>
    <path d="M9 4 H5 V20 H9" />
    <path d="M10 12 H20 M16.5 8.5 L20 12 L16.5 15.5" />
  </>
);

const GRUPOS = [
  {
    t: 'Ajustes de la cuenta',
    items: [
      { k: 'foto', n: 'Foto de perfil', ic: IC_FOTO, q: 'foto perfil avatar imagen' },
      { k: 'nombre', n: 'Nombre de usuario', ic: IC_NOMBRE, q: 'nombre usuario alias apodo cambiar' },
      { k: 'banner', n: 'Banner', ic: IC_BANNER, q: 'banner portada fondo imagen inicio' }
    ]
  },
  {
    t: 'Aplicación',
    items: [
      { k: 'avisos', n: 'Notificaciones', ic: IC_AVISOS, q: 'notificaciones avisos alertas push campana' }
    ]
  },
  {
    t: '',
    items: [
      { k: 'salir', n: 'Cerrar sesión', ic: IC_SALIR, q: 'cerrar sesion salir logout', peligro: true }
    ]
  }
];

const PAGINAS = { foto: FotoPerfil, nombre: NombrePerfil, banner: BannerPerfil, avisos: AvisosPerfil };
const TITULOS = { foto: 'Foto de perfil', nombre: 'Nombre de usuario', banner: 'Banner', avisos: 'Notificaciones' };

const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const abrirItem = k => {
  if (k === 'salir') {
    if (window.confirm('¿Cerrar sesión?')) cerrarSesion();
    return;
  }
  ajusteIr(k);
};

export default function Ajustes() {
  const [q, setQ] = useState('');
  const k = ajusteSeccion();
  const Pagina = PAGINAS[k];

  if (Pagina) {
    return (
      <div className="fc aj">
        <div className="aj-cab">
          <button type="button" className="aj-x" aria-label="Volver a Ajustes" onClick={() => ajusteIr('')}>
            <Trazo><path d="M15 5 L8 12 L15 19" /></Trazo>
          </button>
          <h1>{TITULOS[k]}</h1>
        </div>
        <Pagina />
      </div>
    );
  }

  const t = norm(q.trim());
  const grupos = GRUPOS
    .map(g => ({ ...g, items: t ? g.items.filter(i => norm(i.n + ' ' + i.q).includes(t)) : g.items }))
    .filter(g => g.items.length);

  return (
    <div className="fc aj">
      <div className="aj-cab">
        <button type="button" className="aj-x" aria-label="Cerrar ajustes" onClick={cerrarAjustes}>
          <Trazo><path d="M6 6 L18 18 M18 6 L6 18" /></Trazo>
        </button>
        <h1>Ajustes</h1>
      </div>
      <label className="aj-bus">
        <Trazo><circle cx="11" cy="11" r="6.5" /><path d="M16 16 L20.5 20.5" /></Trazo>
        <input type="search" placeholder="Buscar" aria-label="Buscar en ajustes" autoComplete="off" value={q} onChange={ev => setQ(ev.target.value)} />
      </label>
      {grupos.map(g => (
        <section className="aj-grupo" key={g.t || 'sesion'}>
          {g.t ? <h2 className="aj-gt">{g.t}</h2> : null}
          <ul className="aj-lista">
            {g.items.map(i => (
              <li key={i.k}>
                <button type="button" className={i.peligro ? 'aj-fila peligro' : 'aj-fila'} onClick={() => abrirItem(i.k)}>
                  <Trazo clase="ic">{i.ic}</Trazo>
                  <span>{i.n}</span>
                  {i.peligro ? null : <Trazo clase="ch"><path d="M9 5 L16 12 L9 19" /></Trazo>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!grupos.length && <p className="aj-vacio">No encontré ajustes con “{q.trim()}”.</p>}
    </div>
  );
}
