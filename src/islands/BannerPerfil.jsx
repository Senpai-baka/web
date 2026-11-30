import React, { useRef, useState } from 'react';
import { Sec, Accion } from './ui.jsx';
import { useMe } from '../bridge/store.js';
import { publicar, aviso } from '../bridge/acciones.js';
import { API } from '../lib/api.js';
import { leerImagen } from './FotoPerfil.jsx';

const ANCHO = 800;
const ALTO = 240;
const MAX_ORIGEN = 15 * 1024 * 1024;
const MAX_DATOS = 140000;

async function prepararBanner(archivo) {
  const img = await leerImagen(archivo);
  const w = img.width, h = img.height;
  if (!w || !h) throw new Error('imagen vacía');
  const escala = Math.max(ANCHO / w, ALTO / h);
  const sw = ANCHO / escala, sh = ALTO / escala;
  const c = document.createElement('canvas');
  c.width = ANCHO;
  c.height = ALTO;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#100d17';
  ctx.fillRect(0, 0, ANCHO, ALTO);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, ANCHO, ALTO);
  if (img.close) img.close();
  for (const calidad of [0.85, 0.72, 0.6, 0.48]) {
    const url = c.toDataURL('image/jpeg', calidad);
    if (url.length <= MAX_DATOS) return url;
  }
  throw new Error('imagen pesada');
}

function Vista({ v }) {
  const [fallo, setFallo] = useState(false);
  return (
    <div className="fc-banner-vista">
      {v && !fallo ? <img src={`${API}/api/banner?v=${v}`} alt="" decoding="async" onError={() => setFallo(true)} /> : null}
    </div>
  );
}

export default function BannerPerfil() {
  const me = useMe();
  const entrada = useRef(null);
  const boton = useRef(null);
  const [ocupado, setOcupado] = useState(false);

  const elegir = async ev => {
    const campo = ev.target;
    const archivo = campo.files && campo.files[0];
    campo.value = '';
    if (!archivo) return;
    if (!/^image\//.test(archivo.type)) return aviso('Elige una imagen (JPG, PNG o WebP).');
    if (archivo.size > MAX_ORIGEN) return aviso('Esa imagen pesa demasiado (máximo 15 MB).');
    setOcupado(true);
    let imagen;
    try { imagen = await prepararBanner(archivo); }
    catch (_) { setOcupado(false); return aviso('No pude preparar esa imagen. Prueba con otra (JPG, PNG o WebP).'); }
    try { await publicar(boton.current, '/api/banner', { imagen }); }
    finally { setOcupado(false); }
  };

  return (
    <Sec k="perfil-banner" titulo="Banner" extra={me?.banner ? 'Personalizado' : 'Predeterminado'}>
      <div className="bloque vidrio fc-banner">
        <Vista key={me?.banner || 0} v={me?.banner} />
        <p className="mut peq">Se muestra arriba en tu Inicio. Se recorta en formato panorámico, así que una imagen horizontal queda mejor.</p>
        <div className="fc-acciones">
          <button ref={boton} type="button" className="mini" aria-disabled={ocupado ? 'true' : undefined}
            onClick={() => { if (!ocupado) entrada.current.click(); }}>
            {ocupado ? 'Subiendo…' : me?.banner ? 'Cambiar banner' : 'Subir banner'}
          </button>
          {me?.banner ? <Accion ruta="/api/banner" cuerpo={{ quitar: true }} confirmar="¿Quitar tu banner?">Quitar banner</Accion> : null}
        </div>
        <input ref={entrada} type="file" accept="image/*" hidden onChange={elegir} />
      </div>
    </Sec>
  );
}
