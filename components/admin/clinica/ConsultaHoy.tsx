'use client'

/**
 * «Consulta de hoy» (UX del médico, fase 4, nov-2026; lienzo «OVM · Experiencia
 * del médico», pantalla 3): la nota al centro. A la izquierda lo que hay que
 * saber de un vistazo; al centro el motivo de la cita y la nota S/O/A/P con
 * dictado y guardado solo; a la derecha lo que se hace al terminar.
 *
 * Solo usa la API de siempre: crear y editar la nota (`mascotas/:id/notas`,
 * `notas/:id`), firmarla (`notas/:id/firma`) y avanzar la cita
 * (`agenda/citas/:id/estado`, que genera el cargo al finalizar). La nota
 * firmada sigue siendo inmutable; el dictado solo escribe texto en el campo.
 */
import Link from 'next/link'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { motivosFrecuentes } from '../../../lib/clinica/motivosNota'
import type { InternamientoBreve } from '../../../lib/clinica/hospital'
import type { PaqueteVendidoVista } from '../../../lib/clinica/paquetes'
import type { PlanBreve } from '../../../lib/clinica/rehabilitacion'
import type { CartillaVista, CitaVista, MascotaVista, NotaVista, PesoVista } from '../../../lib/clinica/tipos'
import { useDictado } from '../useDictado'
import { api, Aviso, Boton, Confirmar, ErrorForm, fecha, hoyISO, Icono, momento, Pastilla, useCarga, useClinica } from './comun'

type Campo = 'subjetivo' | 'objetivo' | 'analisis' | 'plan'
type DatosNota = { fecha: string; tipo: string; titulo: string; subjetivo: string; objetivo: string; analisis: string; plan: string }
const CAMPOS: { k: Campo; letra: string; titulo: string; ayuda: string }[] = [
  { k: 'subjetivo', letra: 'S', titulo: 'Lo que cuenta el tutor', ayuda: 'Desde cuándo, cómo empezó, qué ha notado.' },
  { k: 'objetivo', letra: 'O', titulo: 'Lo que encuentras', ayuda: 'Exploración, constantes, estudios.' },
  { k: 'analisis', letra: 'A', titulo: 'Tu valoración', ayuda: 'Diagnóstico presuntivo y diferenciales.' },
  { k: 'plan', letra: 'P', titulo: 'Plan', ayuda: 'Tratamiento, estudios, indicaciones y seguimiento.' },
]
const ESPERA_GUARDADO_MS = 1800

const desdeNota = (n: NotaVista): DatosNota => ({ fecha: n.fecha, tipo: n.tipo, titulo: n.titulo, subjetivo: n.subjetivo ?? '', objetivo: n.objetivo ?? '', analisis: n.analisis ?? '', plan: n.plan ?? '' })
const juntar = (previo: string, nuevo: string) => (previo.trim() ? `${previo.replace(/\s+$/, '')} ${nuevo}` : nuevo)
const haceCuanto = (desde: number, ahora: number) => {
  const s = Math.max(0, Math.round((ahora - desde) / 1000))
  return s < 10 ? 'Guardado' : s < 60 ? `Guardado hace ${s} s` : `Guardado hace ${Math.round(s / 60)} min`
}

/* ───────────────────────────── la nota ───────────────────────────── */

function NotaConsulta({ mascotaId, inicial, tituloSugerido, previas, onFirmada }: { mascotaId: number; inicial: NotaVista | null; tituloSugerido: string; previas: string[]; onFirmada: (n: NotaVista) => void }) {
  const { catalogo } = useClinica()
  const [nota, setNota] = useState<NotaVista | null>(inicial)
  const [d, setD] = useState<DatosNota>(inicial ? desdeNota(inicial) : { fecha: hoyISO(), tipo: 'consulta', titulo: tituloSugerido, subjetivo: '', objetivo: '', analisis: '', plan: '' })
  const [sucio, setSucio] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [guardadoEn, setGuardadoEn] = useState<number | null>(() => (inicial ? Date.now() : null))
  const [error, setError] = useState<string | null>(null)
  const [firmando, setFirmando] = useState(false)
  const [campo, setCampo] = useState<Campo>('subjetivo')
  const [ahora, setAhora] = useState(() => Date.now())
  const notaRef = useRef<NotaVista | null>(inicial)
  const enVuelo = useRef<Promise<NotaVista | null> | null>(null)
  const datosRef = useRef(d)
  useEffect(() => {
    datosRef.current = d
  }, [d])

  const set = (k: keyof DatosNota, v: string) => {
    setD((x) => ({ ...x, [k]: v }))
    setSucio(true)
  }
  const dictado = useDictado(
    useCallback(
      (t: string) => {
        setD((x) => ({ ...x, [campo]: juntar(x[campo], t) }))
        setSucio(true)
      },
      [campo],
    ),
  )

  /* Guarda lo que haya (crea el borrador la primera vez). Un guardado a la vez: el siguiente espera al anterior. */
  const guardar = useCallback(async (): Promise<NotaVista | null> => {
    if (enVuelo.current) await enVuelo.current.catch(() => null)
    const datos = datosRef.current
    if (!datos.titulo.trim()) {
      setError('Escribe el motivo para poder guardar la nota.')
      return null
    }
    const tarea = (async () => {
      setGuardando(true)
      setError(null)
      try {
        const previa = notaRef.current
        const n = previa ? await api.post<NotaVista>(`notas/${previa.id}`, datos) : await api.post<NotaVista>(`mascotas/${mascotaId}/notas`, datos)
        notaRef.current = n
        setNota(n)
        setGuardadoEn(Date.now())
        if (datosRef.current === datos) setSucio(false)
        return n
      } catch (e) {
        setError(e instanceof Error ? e.message : 'No se pudo guardar.')
        return null
      } finally {
        setGuardando(false)
      }
    })()
    enVuelo.current = tarea
    const r = await tarea
    if (enVuelo.current === tarea) enVuelo.current = null
    return r
  }, [mascotaId])

  /* Guardado solo: unos segundos después de dejar de escribir, si hay algo que guardar. */
  const hayTexto = Boolean(d.subjetivo.trim() || d.objetivo.trim() || d.analisis.trim() || d.plan.trim())
  useEffect(() => {
    if (!sucio || !d.titulo.trim() || (!hayTexto && !notaRef.current)) return
    const t = setTimeout(() => void guardar(), ESPERA_GUARDADO_MS)
    return () => clearTimeout(t)
  }, [d, sucio, hayTexto, guardar])
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 5000)
    return () => clearInterval(t)
  }, [])

  const firmar = async () => {
    setFirmando(false)
    if (dictado.activo) dictado.detener()
    const n = sucio || !notaRef.current ? await guardar() : notaRef.current
    if (!n) return
    try {
      onFirmada(await api.post<NotaVista>(`notas/${n.id}/firma`))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo firmar.')
    }
  }

  const estado = guardando ? 'Guardando…' : sucio ? (d.titulo.trim() ? 'Sin guardar' : 'Escribe el motivo') : guardadoEn ? haceCuanto(guardadoEn, ahora) : nota ? 'Borrador' : 'Aún sin guardar'
  const motivos = motivosFrecuentes(previas, 6)
  const campoActivo = CAMPOS.find((c) => c.k === campo)!
  return (
    <section className="fz-tarjeta cl-caja cl-cons__nota" aria-labelledby="cons-nota">
      <div className="cl-cons__nota-cab">
        <h2 className="fz-h2" id="cons-nota">
          Nota de la consulta
        </h2>
        <span className={`fz-chico cl-cons__guardado${error ? ' is-malo' : sucio ? '' : ' is-ok'}`} role="status">
          {estado}
        </span>
        {dictado.soporte && (
          <button type="button" className={`fz-btn fz-btn--chico cl-cons__dictar${dictado.activo ? ' is-on' : ''}`} onClick={() => (dictado.activo ? dictado.detener() : dictado.iniciar())} aria-pressed={dictado.activo}>
            <Icono n={dictado.activo ? 'stop' : 'mic'} chico /> {dictado.activo ? 'Detener' : 'Dictar'}
          </button>
        )}
      </div>
      {dictado.activo && (
        <p className="cl-cons__oyendo" aria-live="polite">
          Dictando en <b>{campoActivo.letra} · {campoActivo.titulo}</b>
          {dictado.parcial ? <span className="fz-tenue"> · {dictado.parcial}</span> : ' · habla con naturalidad; toca otro campo para cambiar'}
        </p>
      )}
      {dictado.error && <p className="fz-chico cl-cons__aviso-malo">{dictado.error}</p>}

      <label className="fz-campo">
        <span className="fz-etiqueta">Motivo</span>
        <input className="fz-input" value={d.titulo} onChange={(e) => set('titulo', e.target.value)} placeholder="Ej. Cojera" maxLength={160} />
      </label>
      {!nota && (
        <div className="cl-motivos" role="group" aria-label="Motivos frecuentes">
          {motivos.map((x) => (
            <button key={x} type="button" className={`fz-chip${d.titulo === x ? ' is-on' : ''}`} aria-pressed={d.titulo === x} onClick={() => set('titulo', x)}>
              {x}
            </button>
          ))}
        </div>
      )}

      <div className="cl-cons__soap">
        {CAMPOS.map((c) => (
          <label key={c.k} className={`fz-campo cl-soap-campo cl-cons__campo${dictado.activo && campo === c.k ? ' is-dictando' : ''}`}>
            <span className="fz-etiqueta">
              <span className="cl-soap-letra" aria-hidden="true">
                {c.letra}
              </span>
              {c.titulo}
            </span>
            <textarea className="fz-input" rows={c.k === 'objetivo' ? 4 : 3} value={d[c.k]} onFocus={() => setCampo(c.k)} onChange={(e) => set(c.k, e.target.value)} placeholder={c.ayuda} />
          </label>
        ))}
      </div>
      <ErrorForm error={error} />
      <div className="fz-acciones-fin">
        <Boton onClick={() => void guardar()} disabled={guardando || (!sucio && Boolean(nota))}>
          Guardar borrador
        </Boton>
        <Boton tono="navy" onClick={() => (d.titulo.trim() ? setFirmando(true) : setError('Escribe el motivo antes de firmar.'))} disabled={guardando || (!hayTexto && !nota)}>
          Firmar nota
        </Boton>
      </div>
      <p className="fz-chico fz-tenue">
        Se guarda sola como borrador mientras escribes. {catalogo.permisos.superadmin ? '' : 'Solo tú la ves en «Para tu firma» hasta firmarla. '}Firmada ya no cambia: solo admite adendas.
      </p>
      {firmando && (
        <Confirmar titulo="¿Firmar la nota de la consulta?" etiquetaSi="Firmar" onNo={() => setFirmando(false)} onSi={() => void firmar()}>
          <p>Se guarda y queda firmada a tu nombre. Una nota firmada ya no se puede editar ni borrar: solo admite adendas.</p>
        </Confirmar>
      )}
    </section>
  )
}

/* ───────────────────────────── la pantalla ───────────────────────────── */

export function ConsultaHoy({
  m,
  notas,
  cartilla,
  pesos,
  vencidas,
  citas,
  irA,
  onNotaFirmada,
  onCita,
}: {
  m: MascotaVista
  notas: NotaVista[]
  cartilla: CartillaVista[]
  pesos: PesoVista[]
  vencidas: CartillaVista[]
  citas: CitaVista[]
  irA: (pestana: string) => void
  onNotaFirmada: () => void
  onCita: () => void
}) {
  const { base, catalogo } = useClinica()
  const p = catalogo.permisos
  const hoy = hoyISO()
  const yo = catalogo.usuario.id

  /* La cita de hoy en curso (o la primera que sigue hoy) da el motivo y «Terminar». */
  const deHoy = citas.filter((c) => c.dia === hoy && !['cancelada', 'no_asistio'].includes(c.estado)).sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))
  const cita = deHoy.find((c) => c.estado === 'atencion' || c.estado === 'llegada') ?? deHoy.find((c) => c.estado !== 'finalizada') ?? null

  /* Retoma el borrador de hoy (el propio; el superadmin, cualquiera). */
  const [inicial] = useState<NotaVista | null>(() => notas.filter((n) => n.estado === 'borrador' && n.fecha === hoy && (p.superadmin || n.autor?.id === yo)).sort((a, b) => b.id - a.id)[0] ?? null)
  const [firmada, setFirmada] = useState<NotaVista | null>(null)
  const [vuelta, setVuelta] = useState(0)
  const [terminar, setTerminar] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState<{ tono: 'ok' | 'malo'; texto: string } | null>(null)

  const extra = useCarga(
    () =>
      Promise.all([
        p.verExpediente ? api.get<PlanBreve[]>(`mascotas/${m.id}/rehabilitacion`).catch(() => [] as PlanBreve[]) : Promise.resolve([] as PlanBreve[]),
        p.verExpediente ? api.get<InternamientoBreve[]>(`mascotas/${m.id}/internamientos`).catch(() => [] as InternamientoBreve[]) : Promise.resolve([] as InternamientoBreve[]),
        p.agenda ? api.get<{ vendidos: PaqueteVendidoVista[] }>(`mascotas/${m.id}/paquetes`).then((r) => r.vendidos).catch(() => [] as PaqueteVendidoVista[]) : Promise.resolve([] as PaqueteVendidoVista[]),
      ]),
    [m.id],
  )
  const [planes, internamientos, paquetes] = extra.datos ?? [[], [], []]
  const plan = planes.find((x) => x.estado === 'activo') ?? null
  const internado = internamientos.find((x) => x.estado === 'internado') ?? null
  const paquete = paquetes.find((x) => x.estado === 'activo') ?? null

  const firmadas = notas.filter((n) => n.estado === 'firmada' && n.id !== firmada?.id).sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id)
  const ultima = firmadas[0] ?? null
  const ultimoPeso = [...pesos].sort((a, b) => b.fecha.localeCompare(a.fecha))[0] ?? null
  const proximaCartilla = cartilla.filter((c) => c.proximaFecha && c.proximaFecha >= hoy).sort((a, b) => a.proximaFecha!.localeCompare(b.proximaFecha!))[0] ?? null
  const hrefCita = `${base}/agenda?mascota=${m.id}&nueva=1`
  const tituloSugerido = cita ? cita.servicio.nombre : ''
  const enCurso = cita && (cita.estado === 'atencion' || cita.estado === 'llegada') ? cita : null

  const terminarCita = async () => {
    if (!enCurso) return
    setOcupado(true)
    setAviso(null)
    try {
      if (enCurso.estado === 'llegada') await api.post(`agenda/citas/${enCurso.id}/estado`, { estado: 'atencion' })
      await api.post(`agenda/citas/${enCurso.id}/estado`, { estado: 'finalizada' })
      setAviso({ tono: 'ok', texto: `Cita terminada. ${enCurso.presupuesto ? 'El presupuesto' : enCurso.paquete ? 'El uso del paquete' : 'El cargo'} quedó para recepción.` })
      setTerminar(false)
      onCita()
    } catch (e) {
      setAviso({ tono: 'malo', texto: e instanceof Error ? e.message : 'No se pudo terminar la cita.' })
    } finally {
      setOcupado(false)
    }
  }

  return (
    <div className="cl-cons">
      <aside className="cl-cons__vistazo" aria-label="De un vistazo">
        <h2 className="fz-eyebrow">De un vistazo</h2>
        <ul className="cl-cons__lista">
          <li>
            <span className="fz-eyebrow">Última consulta</span>
            {ultima ? (
              <button type="button" className="fz-link" onClick={() => irA('notas')}>
                <b>{fecha(ultima.fecha)}</b> · {ultima.titulo}
              </button>
            ) : (
              <b>Sin notas firmadas</b>
            )}
          </li>
          <li className={vencidas.length ? 'is-malo' : ''}>
            <span className="fz-eyebrow">Cartilla</span>
            <b>{vencidas.length ? `${vencidas[0].producto} vencida${vencidas.length > 1 ? ` (+${vencidas.length - 1})` : ''}` : proximaCartilla ? `Al día · ${proximaCartilla.producto} el ${fecha(proximaCartilla.proximaFecha, false)}` : cartilla.length ? 'Sin refuerzos indicados' : 'Sin registros'}</b>
          </li>
          <li>
            <span className="fz-eyebrow">Peso</span>
            <b>{ultimoPeso ? `${ultimoPeso.kg} kg · ${fecha(ultimoPeso.fecha, false)}` : 'Sin registro'}</b>
          </li>
          {paquete && (
            <li>
              <span className="fz-eyebrow">Paquete</span>
              <b>
                {paquete.nombre} · quedan {paquete.renglones.reduce((s, r) => s + r.quedan, 0)} de {paquete.renglones.reduce((s, r) => s + r.total, 0)}
              </b>
            </li>
          )}
          {(plan || internado) && (
            <li className="is-caso">
              <span className="fz-eyebrow">Caso activo</span>
              {internado && (
                <Link href={`${base}/hospital/${internado.id}`}>
                  <b>Internado · día {internado.dias}</b> · {internado.motivo}
                </Link>
              )}
              {plan && (
                <Link href={`${base}/rehabilitacion/${plan.id}`}>
                  <b>Rehabilitación · sesión {plan.sesiones}{plan.sesionesPrevistas ? ` de ${plan.sesionesPrevistas}` : ''}</b>
                  {plan.cumplimiento7 != null ? ` · en casa ${plan.cumplimiento7} %` : ''} · {plan.motivo}
                </Link>
              )}
            </li>
          )}
        </ul>
      </aside>

      <div className="cl-cons__centro">
        {cita && (cita.notasTutor || cita.notasInternas) && (
          <div className="cl-cons__motivo">
            {cita.notasTutor && (
              <p>
                <span className="fz-eyebrow">Motivo (lo escribió el tutor)</span>«{cita.notasTutor}»
              </p>
            )}
            {cita.notasInternas && (
              <p>
                <span className="fz-eyebrow">Nota de recepción</span>«{cita.notasInternas}»
              </p>
            )}
          </div>
        )}
        {firmada ? (
          <section className="fz-tarjeta cl-caja fz-stack fz-stack--chico" aria-labelledby="cons-firmada">
            <div className="fz-entre">
              <h2 className="fz-h2" id="cons-firmada">
                {firmada.titulo}
              </h2>
              <Pastilla tono="ok">Firmada {momento(firmada.firmadaEn)}</Pastilla>
            </div>
            <div className="cl-soap">
              {CAMPOS.map((c) => (
                <div key={c.k}>
                  <b>{c.titulo}</b>
                  <p>{firmada[c.k] || <span className="fz-tenue">—</span>}</p>
                </div>
              ))}
            </div>
            <div className="fz-acciones-fin">
              <Boton
                onClick={() => {
                  setFirmada(null)
                  setVuelta((n) => n + 1)
                }}
              >
                <Icono n="mas" chico /> Otra nota
              </Boton>
            </div>
          </section>
        ) : (
          <NotaConsulta
            key={vuelta}
            mascotaId={m.id}
            inicial={vuelta === 0 ? inicial : null}
            tituloSugerido={vuelta === 0 ? tituloSugerido : ''}
            previas={notas.map((n) => n.titulo)}
            onFirmada={(n) => {
              setFirmada(n)
              onNotaFirmada()
            }}
          />
        )}
      </div>

      <aside className="cl-cons__fin" aria-labelledby="cons-fin">
        <h2 className="fz-eyebrow" id="cons-fin">
          Al terminar
        </h2>
        {aviso && <Aviso tono={aviso.tono}>{aviso.texto}</Aviso>}
        <div className="cl-cons__acciones">
          <button type="button" className="cl-cons__accion" onClick={() => irA('recetas')}>
            <b>Receta</b>
            <span>Hacerla o surtirla en farmacia</span>
          </button>
          {p.agenda && m.estado === 'activo' && (
            <Link className="cl-cons__accion" href={hrefCita}>
              <b>Siguiente cita</b>
              <span>Agendar el control</span>
            </Link>
          )}
          {plan && (
            <Link className="cl-cons__accion" href={`${base}/rehabilitacion/${plan.id}`}>
              <b>Ajustar ejercicios</b>
              <span>Plan de rehabilitación</span>
            </Link>
          )}
          {vencidas.length > 0 && (
            <button type="button" className="cl-cons__accion is-aviso" onClick={() => irA('cartilla')}>
              <b>Registrar en cartilla</b>
              <span>{vencidas[0].producto} vencida</span>
            </button>
          )}
          {enCurso && p.agenda && (
            <button type="button" className="cl-cons__accion is-principal" onClick={() => setTerminar(true)} disabled={ocupado}>
              <b>Terminar y pasar a cobro</b>
              <span>
                {enCurso.servicio.nombre} · {enCurso.presupuesto ? 'cobra el presupuesto' : enCurso.paquete ? 'se descuenta del paquete' : 'recepción cobra'}
              </span>
            </button>
          )}
        </div>
        <p className="fz-chico fz-tenue">Presupuesto de cirugía, internar, documentos y peso están en «Historia» y «Documentos».</p>
      </aside>

      {terminar && enCurso && (
        <Confirmar titulo={`¿Terminar la cita de ${m.nombre}?`} etiquetaSi="Terminar cita" ocupado={ocupado} onNo={() => setTerminar(false)} onSi={() => void terminarCita()}>
          <p>
            Se finaliza «{enCurso.servicio.nombre}» de las {enCurso.horaInicio} y {enCurso.presupuesto ? 'el total del presupuesto' : enCurso.paquete ? 'se descuenta del paquete' : 'su cargo'} pasa a Finanzas para cobrarse. No tiene vuelta atrás.
          </p>
          {!firmada && <p className="cl-cons__aviso-malo">La nota de hoy sigue sin firmar: queda en «Para tu firma».</p>}
        </Confirmar>
      )}
    </div>
  )
}
