import React, { useRef, useState } from 'react';
import { Sec, Accion, Avatar } from './ui.jsx';
import { publicar, aviso } from '../bridge/acciones.js';
import { prepararFoto } from './FotoPerfil.jsx';

const MAX_ORIGEN = 15 * 1024 * 1024;

export default function FotoClan({ c }) {
  const entrada = useRef(null);
  const boton = useRef(null);
  const [ocupado, setOcupado] = useState(false);

  const elegir = async e => {
    const campo = e.target;
    const archivo = campo.files && campo.files[0];
    campo.value = '';
    if (!archivo) return;
    if (!/^image\//.test(archivo.type)) return aviso('Elige una imagen (JPG, PNG o WebP).');
    if (archivo.size > MAX_ORIGEN) return aviso('Esa imagen pesa demasiado (máximo 15 MB).');
    setOcupado(true);
    let imagen;
    try { imagen = await prepararFoto(archivo); }
    catch (_) { setOcupado(false); return aviso('No pude leer esa imagen. Prueba con otra (JPG, PNG o WebP).'); }
    try { await publicar(boton.current, '/api/clan/foto', { imagen }); }
    finally { setOcupado(false); }
  };

  return (
    <Sec k="cl-foto" titulo="Foto del clan" extra={c.foto ? 'Personalizada' : 'Sin foto'}>
      <div className="bloque vidrio cl-foto">
        <Avatar r={{ cref: c.clave, foto: c.foto, nombre: c.nombre }} />
        <div className="cl-foto-c">
          <p className="mut peq">Solo el líder puede cambiarla. Se recorta en cuadrado y se muestra junto al nombre del clan en el clan, el top y la guerra.</p>
          <div className="cl-acciones">
            <button ref={boton} type="button" className="mini" aria-disabled={ocupado ? 'true' : undefined}
              onClick={() => { if (!ocupado) entrada.current.click(); }}>
              {ocupado ? 'Subiendo…' : c.foto ? 'Cambiar foto' : 'Subir foto'}
            </button>
            {c.foto ? <Accion ruta="/api/clan/foto" cuerpo={{ quitar: true }} confirmar="¿Quitar la foto del clan?">Quitar foto</Accion> : null}
          </div>
        </div>
        <input ref={entrada} type="file" accept="image/*" hidden onChange={elegir} />
      </div>
    </Sec>
  );
}
