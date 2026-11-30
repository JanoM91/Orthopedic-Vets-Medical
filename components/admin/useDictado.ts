'use client'

/**
 * Dictado del navegador (Web Speech API) para escribir con la voz en un campo
 * (UX del médico, fase 4: la nota de la consulta). Igual que la nota de voz de
 * Finanzas (`finanzas/Voz.tsx`): el navegador convierte la voz en texto en el
 * propio aparato y no se sube audio. Aquí no interviene Claude: el texto
 * dictado se escribe tal cual en el campo y el médico lo corrige.
 *
 * Safari (iPhone y Mac) y Chrome lo tienen; Firefox no (`soporte` = false y la
 * pantalla esconde el botón; queda el micrófono del teclado del teléfono).
 */
import { useCallback, useEffect, useRef, useState } from 'react'

type ResultadoDictado = { isFinal: boolean; 0: { transcript: string } }
type EventoDictado = { resultIndex: number; results: { length: number; [i: number]: ResultadoDictado } }
type Dictado = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: EventoDictado) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
type ConstructorDictado = new () => Dictado

function constructorDictado(): ConstructorDictado | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: ConstructorDictado; webkitSpeechRecognition?: ConstructorDictado }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

/** `onTexto` recibe cada frase ya terminada; `parcial` es lo que se está oyendo. */
export function useDictado(onTexto: (texto: string) => void) {
  const [soporte, setSoporte] = useState(false)
  const [activo, setActivo] = useState(false)
  const [parcial, setParcial] = useState('')
  const [error, setError] = useState<string | null>(null)
  const dictado = useRef<Dictado | null>(null)
  const destino = useRef(onTexto)
  useEffect(() => {
    destino.current = onTexto
  })
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depende del navegador: solo se sabe después de montar
    setSoporte(Boolean(constructorDictado()))
    return () => dictado.current?.abort()
  }, [])

  const detener = useCallback(() => dictado.current?.stop(), [])
  const iniciar = useCallback(() => {
    const C = constructorDictado()
    if (!C || dictado.current) return
    const d = new C()
    d.lang = 'es-MX'
    d.continuous = true
    d.interimResults = true
    d.onresult = (e) => {
      let oyendo = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) {
          const t = r[0].transcript.trim()
          if (t) destino.current(t)
        } else oyendo += r[0].transcript
      }
      setParcial(oyendo)
    }
    d.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return
      setError(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'El navegador no dio permiso de usar el micrófono.' : 'El dictado se detuvo. Vuelve a tocar «Dictar».')
    }
    d.onend = () => {
      dictado.current = null
      setActivo(false)
      setParcial('')
    }
    dictado.current = d
    setError(null)
    setActivo(true)
    try {
      d.start()
    } catch {
      dictado.current = null
      setActivo(false)
      setError('No se pudo iniciar el dictado.')
    }
  }, [])

  return { soporte, activo, parcial, error, iniciar, detener }
}
