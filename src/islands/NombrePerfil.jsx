import React, { useRef, useState } from 'react';
import { useMe } from '../bridge/store.js';
import { publicar, aviso } from '../bridge/acciones.js';

const MAX = 20;
const RUTA = '/api/nombre';

export default function NombrePerfil() {
  const me = useMe();
  const boton = useRef(null);
  const [nombre, setNombre] = useState(me?.alias || '');
  const [ocupado, setOcupado] = useState(false);

  const limpio = nombre.trim();
  const valido = limpio.length > 0 && limpio !== (me?.alias || '');

  const guardar = async e => {
    e.preventDefault();
    if (ocupado) return;
    if (!valido) return aviso('Escribe un nombre distinto al actual.');
    setOcupado(true);
    try { await publicar(boton.current, RUTA, { nombre: limpio }); }
    finally { setOcupado(false); }
  };

  return (
    <form className="aj-pag" onSubmit={guardar}>
      <div className="bloque vidrio aj-nombre">
        <p className="mut peq">Este es el nombre que ven los demás jugadores en rankings, clanes y tu perfil.</p>
        <label className="aj-nombre-campo">
          <input type="text" value={nombre} maxLength={MAX} autoComplete="off" spellCheck="false"
            aria-label="Nombre de usuario" placeholder="Tu nombre" onChange={ev => setNombre(ev.target.value)} />
          <span className="aj-nombre-n">{nombre.length}/{MAX}</span>
        </label>
        <div className="fc-acciones">
          <button ref={boton} type="submit" className="mini" aria-disabled={!valido || ocupado ? 'true' : undefined}>
            {ocupado ? 'Guardando…' : 'Guardar nombre'}
          </button>
        </div>
      </div>
    </form>
  );
}
