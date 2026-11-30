'use client'

import React, { useState } from 'react'
import { COOKIE_MODO, type Modo } from '../../lib/modoPanel'

/**
 * Botón Consulta | Negocio (UX del médico, fase 1, nov-2026). Guarda el modo en
 * la cookie `ovm-modo` (un año, este aparato) y recarga el panel desde el
 * inicio: el menú y el tablero son componentes de servidor y leen la cookie.
 */
function guardarModo(m: Modo) {
  document.cookie = `${COOKIE_MODO}=${m}; path=/; max-age=31536000; samesite=lax`
}

export default function SelectorModo({ modo, rutaAdmin, compacto }: { modo: Modo; rutaAdmin: string; compacto?: boolean }) {
  const [ocupado, setOcupado] = useState(false)
  const cambiar = (m: Modo) => {
    if (m === modo || ocupado) return
    setOcupado(true)
    guardarModo(m)
    window.location.assign(rutaAdmin)
  }
  return (
    <div className={`mx-modo${compacto ? ' mx-modo--compacto' : ''}`} role="group" aria-label="Modo del panel">
      {(['consulta', 'negocio'] as Modo[]).map((m) => (
        <button key={m} type="button" className={`mx-modo__op${m === modo ? ' is-on' : ''}`} aria-pressed={m === modo} disabled={ocupado} onClick={() => cambiar(m)}>
          {m === 'consulta' ? 'Consulta' : 'Negocio'}
        </button>
      ))}
    </div>
  )
}
