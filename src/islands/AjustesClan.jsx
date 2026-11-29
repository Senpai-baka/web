import React, { useState } from 'react';
import { fmt } from '../lib/format.js';
import { Sec, Campo, Accion } from './ui.jsx';

const LEMA_MAX = 60;
const NOMBRE_MAX = 16;

export default function AjustesClan({ c }) {
  const [lema, setLema] = useState(c.lema || '');
  const [nombre, setNombre] = useState('');
  const nuevo = nombre.trim();
  const motivoNombre = nuevo.length < 3
    ? 'Escribe el nuevo nombre (3 a 16 letras o números).'
    : c.banco < c.costoNombre ? `Al banco del clan le faltan ${fmt(c.costoNombre - c.banco)}.` : null;

  return (
    <Sec k="cl-ajustes" titulo="Ajustes del clan" extra={c.abierto ? 'Abierto' : 'Solo invitación'}>
      <div className="bloque vidrio">
        <strong>Lema</strong>
        <p className="mut peq">Se muestra en el perfil público del clan (máximo {LEMA_MAX} caracteres).</p>
        <Campo texto max={LEMA_MAX} valor={lema} onCambio={setLema} ph="Escribe un lema" />
        <div className="btns uno">
          <Accion ruta="/api/clan/lema" campos={{ texto: lema }}>Guardar lema</Accion>
        </div>
      </div>
      <div className="bloque vidrio">
        <strong>Nombre del clan</strong>
        <p className="mut peq">Cambiarlo cuesta {fmt(c.costoNombre)} del banco del clan.</p>
        <Campo texto max={NOMBRE_MAX} valor={nombre} onCambio={setNombre} ph="Nuevo nombre (3 a 16 letras o números)" />
        <div className="btns uno">
          <Accion
            ruta="/api/clan/renombrar"
            campos={{ nombre: nuevo }}
            motivo={motivoNombre}
            confirmar={`¿Cambiar el nombre a "${nuevo}" por ${fmt(c.costoNombre)} del banco?`}
          >
            Cambiar nombre
          </Accion>
        </div>
      </div>
      <div className="bloque vidrio">
        <strong>{c.abierto ? 'Clan abierto' : 'Solo por invitación'}</strong>
        <p className="mut peq">{c.abierto ? 'Cualquier jugador sin clan puede unirse desde la web.' : 'Solo entran los jugadores a los que invites.'}</p>
        <div className="btns uno">
          <Accion ruta="/api/clan/abierto" cuerpo={{ abierto: !c.abierto }}>{c.abierto ? 'Cerrar el clan' : 'Abrir el clan'}</Accion>
        </div>
      </div>
    </Sec>
  );
}
