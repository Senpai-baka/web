import React, { memo, useEffect, useLayoutEffect } from 'react';
import { TABS, TITULO } from '../core/datos.js';
import { useEstado } from '../core/estado.js';
import { arrancar } from '../core/sesion.js';
import { iniciarAvisos } from '../core/avisos.js';
import { iniciarCiclos } from '../core/ciclos.js';
import { iniciarTacto } from '../core/tacto.js';
import { iniciarScroll } from '../core/scroll.js';
import { petalos, quitarAmbiente } from '../core/petalos.js';
import { ISLAS, precargarIslas } from '../bridge/islands.jsx';
import * as store from '../state/panel.js';
import TabHost from '../islands/TabHost.jsx';
import Cabecera from './Cabecera.jsx';
import Login from './Login.jsx';
import Mantenimiento from './Mantenimiento.jsx';
import Bloqueo from './Bloqueo.jsx';
import Inicio from './Inicio.jsx';
import Nav from './Nav.jsx';
import { Hoja, Toast } from './Superposiciones.jsx';
import { NAVIDAD, marcarNavidad, Nieve } from './Navidad.jsx';

const Pestana = memo(TabHost);
const TABS_LIBRES = new Set(['ficha', 'jugador', 'ajustes']);

export default function App() {
  const vista = useEstado(s => s.vista);
  const tab = useEstado(s => s.tab);
  const listas = useEstado(s => s.listas);
  const panel = vista === 'panel';
  const hayMe = useEstado(s => !!s.me);
  const bloqueada = useEstado(s => !!(s.me && s.me.economiaBloqueada));
  const libre = !bloqueada || TABS_LIBRES.has(tab);

  useEffect(() => {
    marcarNavidad();
    iniciarAvisos();
    iniciarTacto();
    iniciarScroll();
    iniciarCiclos();
    arrancar();
  }, []);

  useEffect(() => {
    if (panel) precargarIslas(tab === 'inicio' ? null : tab);
  }, [panel]);

  useLayoutEffect(() => {
    if (!panel) return undefined;
    store.restaurarPos(tab);
    return () => {
      const el = document.getElementById('t-' + tab);
      if (el) el.classList.add('ya');
    };
  }, [tab, panel]);

  useLayoutEffect(() => {
    if (panel && hayMe && store.hayPendiente(tab)) store.restaurarPos(tab);
  }, [panel, hayMe, tab]);

  useEffect(() => {
    if (!panel || !hayMe || bloqueada) return undefined;
    if (navigator.connection && navigator.connection.saveData) return undefined;
    const lista = ['inventario', 'tienda', 'hogar', 'ciudad', 'rankings'];
    let vivo = true;
    let id = 0;
    const paso = () => {
      if (!vivo) return;
      const t = lista.shift();
      if (!t) return;
      if (!document.hidden && !store.cache[t] && !store.errores[t]) store.cargar(t);
      id = setTimeout(paso, 800);
    };
    id = setTimeout(paso, 2500);
    return () => { vivo = false; clearTimeout(id); };
  }, [panel, hayMe, bloqueada]);

  useEffect(() => {
    quitarAmbiente();
    if (vista === 'login') {
      petalos(14, 'ambiente');
      document.title = TITULO;
    }
  }, [vista]);

  return (
    <>
      <div id="petalas" aria-hidden="true" />
      {NAVIDAD && <Nieve />}
      <main id="app" className={panel ? 'con-nav' : undefined}>
        <Cabecera panel={panel} fino={panel && tab === 'inicio'} oculta={panel && tab === 'ajustes'} />
        <Login visible={vista === 'login'} />
        {vista === 'mantenimiento' && <Mantenimiento />}
        <section id="v-panel" hidden={!panel}>
          {panel && !libre && <Bloqueo />}
          <div id="t-inicio" hidden={tab !== 'inicio' || !libre}>{panel && libre && <Inicio />}</div>
          {TABS.filter(t => t !== 'inicio').map(t => (
            <div key={t} id={'t-' + t} hidden={tab !== t || !libre}>
              <Pestana t={t} Isla={ISLAS[t]} />
            </div>
          ))}
        </section>
      </main>
      <Nav panel={panel} listas={listas} />
      <Hoja />
      <Toast />
    </>
  );
}
