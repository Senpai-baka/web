import { sel, vista, fijar, notificar } from '../state/panel.js';
import { e } from '../core/estado.js';
import { publicar as publicarAccion } from '../core/acciones.js';
import { aviso as avisoToast } from '../core/avisos.js';
import { abrir, irPerfil, cerrarAjustes as cerrarAjustesNav, verJugador as verJugadorAjeno, volverDeJugador, verClan as verClanAjeno, volverDeClan } from '../core/navegar.js';
import { salir } from '../core/sesion.js';
import { vigilarGacha } from '../core/eventos.js';

export const publicar = (boton, ruta, cuerpo) => publicarAccion(boton, ruta, cuerpo);
export const aviso = (txt, ms) => avisoToast(txt, ms);
export const irA = t => abrir(t);
export const verJugador = ref => verJugadorAjeno(ref);
export const volverJugador = () => volverDeJugador();
export const jugadorRef = () => sel.jugRef;
export const verClan = ref => verClanAjeno(ref);
export const volverClan = () => volverDeClan();
export const perfilIr = s => irPerfil(s);
export const cerrarSesion = () => salir();
export const vigilarFinGacha = fin => vigilarGacha(fin);

const en = (lista, s) => lista.includes(s);
const mas = (n, dir) => Math.max(1, n + dir);

export const buscarClan = q => fijar('clan', { clanQ: q || '' });
export const consultaClan = () => vista('clan').clanQ;

export const gachaSel = () => vista('gacha').gachaSel;
export const gachaIr = s => fijar('gacha', { gachaSel: s, gachaPag: 1, serRef: '', serModo: '', conRef: '' });
export const serieEstado = () => { const v = vista('gacha'); return { q: v.serQ, ref: v.serRef, modo: v.serModo }; };
export const buscarSeries = q => fijar('gacha', { serQ: q || '', serRef: '', serModo: '', gachaPag: 1 });
export const serieElegir = t => fijar('gacha', { serRef: t, serModo: '', gachaPag: 1 });
export const serieQuitar = () => fijar('gacha', { serRef: '', serModo: '', gachaPag: 1 });
export const serieModo = m => fijar('gacha', { serModo: m, gachaPag: 1 });
export const constelacionRef = () => vista('gacha').conRef;
export const constelacionElegir = t => fijar('gacha', { conRef: t });
export const constelacionQuitar = () => fijar('gacha', { conRef: '' });
export const gachaPagina = dir => fijar('gacha', { gachaPag: mas(sel.gachaPag, dir) });
export const abiertasGacha = () => e.abiertas;

export const tiendaCartas = () => { const v = vista('gacha'); return { q: v.ctQ, rareza: v.ctRareza, orden: v.ctOrden, mias: v.ctMias }; };
export const filtrarTiendaCartas = cambios => fijar('gacha', { ...cambios, gachaPag: 1 });
export const topSeccion = () => vista('gacha').topSel;
export const topIr = s => en(['coleccionistas', 'populares'], s) && fijar('gacha', { topSel: s, gachaPag: 1 });

export const inventarioSeccion = () => vista('inventario').invSel;
export const cambiarInventario = s => en(['objetos', 'equipo', 'heroe', 'forja'], s) && fijar('inventario', { invSel: s });

export const ciudadSeccion = () => vista('ciudad').ciudadSel;
export const ciudadIr = s => en(['banco', 'negocios', 'mercader', 'casino', 'loteria', 'dados', 'altar', 'templo', 'arena', 'jugadores'], s) && fijar('ciudad', { ciudadSel: s });
export const buscarJugadores = q => fijar('ciudad', { jugQ: q || '' });
export const consultaJugadores = () => vista('ciudad').jugQ;
export const buscarArena = q => fijar('ciudad', { arenaQ: q || '' });
export const consultaArena = () => vista('ciudad').arenaQ;
export const buscarDados = q => fijar('ciudad', { dadosQ: q || '' });
export const consultaDados = () => vista('ciudad').dadosQ;
export const actualizarCiudad = () => fijar('ciudad', {});
export const buscarPago = q => fijar('ciudad', { pagoQ: q || '' });
export const consultaPago = () => vista('ciudad').pagoQ;

export const tiendaSeccion = () => vista('tienda').tiendaSel;
export const tiendaIr = s => en(['tienda', 'bazar', 'mercado', 'subastas'], s) && fijar('tienda', { tiendaSel: s });
export const tiendaPagina = (k, dir) => fijar('tienda', k === 'mercado' ? { merPag: mas(sel.merPag, dir) } : { subPag: mas(sel.subPag, dir) });

export const hogarSeccion = () => vista('hogar').hogarSel;
export const hogarIr = s => en(['mascota', 'invocacion', 'companero', 'granja'], s) && fijar('hogar', { hogarSel: s, compPag: 1 });
export const companeroPagina = dir => fijar('hogar', { compPag: mas(sel.compPag, dir) });

export const perfilSeccion = () => vista('ficha').perfilSel;

export const ajusteSeccion = () => sel.ajusteSel;
export const ajusteIr = s => {
  sel.ajusteSel = s;
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  notificar('ajustes');
};
export const cerrarAjustes = () => cerrarAjustesNav();

export const tratoEstado = () => ({ q: vista('gacha').gtQ, mia: sel.gtMia, suya: sel.gtSuya });
export const tratoElegir = ref => fijar('gacha', { gtRef: ref, gtPm: 1, gtPs: 1, gtMia: 0, gtSuya: 0 });
export const tratoQuitar = () => fijar('gacha', { gtRef: '', gtMia: 0, gtSuya: 0 });
export const buscarTrato = q => fijar('gacha', { gtQ: q || '', gtRef: '', gtMia: 0, gtSuya: 0 });
export const tratoPagina = (k, dir) => fijar('gacha', k === 'm' ? { gtPm: mas(sel.gtPm, dir) } : { gtPs: mas(sel.gtPs, dir) });
export const tratoCarta = (lado, id) => {
  id = Number(id);
  if (lado === 'mia') sel.gtMia = sel.gtMia === id ? 0 : id; else sel.gtSuya = sel.gtSuya === id ? 0 : id;
  notificar('gacha');
};
