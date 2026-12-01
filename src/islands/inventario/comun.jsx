import React, { useState } from 'react';

export function useElegir() {
  const [sel, setSel] = useState(null);
  const elegir = id => setSel(x => (x === id ? null : id));
  return [sel, elegir];
}

export function Grupo({ t, s, primero }) {
  return (
    <div className={'iv-grupo' + (primero ? ' primero' : '')}>
      <h2>{t}</h2>
      {s ? <span>{s}</span> : null}
    </div>
  );
}
