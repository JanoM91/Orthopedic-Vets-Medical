import Link from 'next/link'
import React from 'react'

import type { MiDia as DatosMiDia, TipoFila } from '../../lib/clinica/miDia'
import { fechaLarga } from '../../lib/whatsapp'
import SelectorModo from './SelectorModo'

/**
 * Inicio del modo Consulta: «Mi día» (UX del médico, fase 2, nov-2026; lienzo
 * «OVM · Experiencia del médico», pantalla 1). Lo pinta Tablero.tsx con
 * `miDia()` (lib/clinica/miDia.ts). Una acción por tarjeta; lo que solo el
 * médico cierra va en «Para tu firma».
 */

const TIPO: Record<TipoFila, string> = { consulta: 'Consulta', cirugia: 'Cirugía', rehabilitacion: 'Rehabilitación', estetica: 'Estética' }
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`
const iniciales = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0]?.toUpperCase())
    .join('')

type ResumenEstetica = { marca: string; activas: number; listas: number; total: number }

export default function MiDia({
  d,
  base,
  nombre,
  saludo,
  modos,
  conAgenda,
  rutaAdmin,
  estetica = null,
  puesta = null,
  admin = false,
  solicitudes = 0,
}: {
  d: DatosMiDia
  base: string
  nombre: string
  saludo: string
  modos: boolean
  conAgenda: boolean
  rutaAdmin: string
  /** Resumen del tablero de estética de hoy (quien tiene el módulo); null si no aplica. */
  estetica?: ResumenEstetica | null
  /** Puesta a punto con pasos pendientes (solo quien administra usuarios). */
  puesta?: { listos: number; total: number } | null
  admin?: boolean
  /** Solicitudes de primera cita del sitio que nadie ha atendido. */
  solicitudes?: number
}) {
  const chips = [
    { n: d.cuenta.citas, t: plural(d.cuenta.citas, 'cita', 'citas'), k: 'citas' },
    { n: d.cuenta.cirugias, t: plural(d.cuenta.cirugias, 'cirugía', 'cirugías'), k: 'cirugia' },
    { n: d.internados.length, t: plural(d.internados.length, 'internado', 'internados'), k: 'hospital' },
    { n: d.cuenta.rehabilitacion, t: plural(d.cuenta.rehabilitacion, 'sesión de rehabilitación', 'sesiones de rehabilitación'), k: 'rehabilitacion' },
  ].filter((c) => c.n > 0)
  const siguiente = d.filas.find((f) => f.estado === 'llegada' || f.estado === 'atencion') ?? d.filas.find((f) => f.estado === 'confirmada' || f.estado === 'solicitada')
  return (
    <div className="fz-app hoy md">
      <header className="hoy__cabecera">
        <div>
          <p className="fz-eyebrow">
            {saludo}
            {nombre ? `, ${nombre}` : ''}
          </p>
          <h1 className="fz-h1">Mi día</h1>
          <p className="fz-tenue fz-chico hoy__bajada">{fechaLarga(d.dia).replace(/^./, (x) => x.toUpperCase())}</p>
        </div>
        <div className="fz-acciones-fin">
          {modos && <SelectorModo modo="consulta" rutaAdmin={rutaAdmin} />}
          {conAgenda && (
            <Link className="fz-btn fz-btn--navy" href={`${base}/agenda?nueva=1`}>
              + Nueva cita
            </Link>
          )}
        </div>
      </header>

      {chips.length > 0 && (
        <ul className="md__chips" aria-label="Resumen del día">
          {chips.map((c) => (
            <li key={c.k} className={`md__chip md__chip--${c.k}`}>
              {c.t}
            </li>
          ))}
          {d.cuenta.hechas > 0 && <li className="md__chip md__chip--hechas">{plural(d.cuenta.hechas, 'hecha', 'hechas')}</li>}
        </ul>
      )}

      <div className="md__rejilla">
        <section className="fz-tarjeta md__linea" aria-labelledby="md-hoy">
          <div className="fz-entre">
            <h2 className="fz-h2" id="md-hoy">
              Hoy
            </h2>
            {conAgenda && (
              <Link className="fz-btn fz-btn--claro fz-btn--chico" href={`${base}/agenda`}>
                Ver agenda
              </Link>
            )}
          </div>
          {d.filas.length === 0 ? (
            <p className="fz-tenue hoy__vacio">{d.abierto ? 'No tienes citas hoy.' : 'Hoy no hay horario de atención ni citas.'}</p>
          ) : (
            <ol className="md__filas">
              {d.filas.map((f) => {
                const presente = f.estado === 'llegada' || f.estado === 'atencion'
                const esSiguiente = siguiente?.citaId === f.citaId
                return (
                  <li key={f.citaId} className={`md__fila md__fila--${f.tipo}${f.estado === 'finalizada' ? ' is-hecha' : ''}${presente ? ' is-presente' : ''}`}>
                    <span className="md__hora">{f.hora}</span>
                    <span className="md__barra" aria-hidden="true" />
                    <span className="md__avatar" aria-hidden="true">
                      {iniciales(f.mascota.nombre)}
                    </span>
                    <span className="md__quien">
                      <b>
                        {f.mascota.nombre} · {f.servicio}
                      </b>
                      <span className="fz-chico fz-tenue">
                        <span className={`md__tipo md__tipo--${f.tipo}`}>{TIPO[f.tipo]}</span>
                        {' · '}
                        <span className={presente ? 'md__aviso--presente' : ''}>{f.aviso}</span>
                        {f.tutor ? ` · ${f.tutor}` : ''}
                      </span>
                      {f.mascota.alertas.length > 0 && <span className="md__alerta">{f.mascota.alertas.join(' · ')}</span>}
                    </span>
                    {f.accion ? (
                      <Link className={`fz-btn fz-btn--chico ${esSiguiente || presente ? 'fz-btn--teal' : 'fz-btn--claro'}`} href={`${base}/${f.accion.ruta}`}>
                        {f.accion.texto}
                      </Link>
                    ) : (
                      <span />
                    )}
                  </li>
                )
              })}
            </ol>
          )}
        </section>

        <aside className="md__lado">
          <section className={`fz-tarjeta hoy__caja${d.paraFirmar.length ? ' md__firma' : ''}`} aria-labelledby="md-firma">
            <h2 className="fz-h2" id="md-firma">
              Para tu firma
            </h2>
            {d.paraFirmar.length === 0 ? (
              <p className="fz-tenue hoy__vacio">Nada pendiente. Todo firmado.</p>
            ) : (
              <ul className="md__pend">
                {d.paraFirmar.slice(0, 8).map((x) => (
                  <li key={x.clave}>
                    <span>
                      <b>{x.texto}</b>
                      <span className="fz-chico fz-tenue">{x.detalle}</span>
                    </span>
                    <Link className="fz-btn fz-btn--claro fz-btn--chico" href={`${base}/${x.ruta}`}>
                      {x.accion}
                    </Link>
                  </li>
                ))}
                {d.paraFirmar.length > 8 && <li className="fz-chico fz-tenue">{plural(d.paraFirmar.length - 8, 'pendiente más', 'pendientes más')}</li>}
              </ul>
            )}
          </section>
          <section className="fz-tarjeta hoy__caja" aria-labelledby="md-hosp">
            <div className="fz-entre">
              <h2 className="fz-h2" id="md-hosp">
                Internados
              </h2>
              <Link className="fz-btn fz-btn--claro fz-btn--chico" href={`${base}/hospital`}>
                Pasar ronda
              </Link>
            </div>
            {d.internados.length === 0 ? (
              <p className="fz-tenue hoy__vacio">No hay pacientes internados.</p>
            ) : (
              <ul className="md__pend">
                {d.internados.map((i) => (
                  <li key={i.id}>
                    <span>
                      <b>
                        {i.mascota.nombre} · día {i.dias}
                        {i.espacio ? ` · ${i.espacio}` : ''}
                      </b>
                      <span className={`fz-chico ${i.atrasadas ? 'md__aviso--malo' : 'fz-tenue'}`}>{i.atrasadas ? plural(i.atrasadas, 'toma atrasada', 'tomas atrasadas') : i.pendientesHoy ? plural(i.pendientesHoy, 'toma pendiente hoy', 'tomas pendientes hoy') : i.motivo}</span>
                    </span>
                    <Link className="fz-btn fz-btn--claro fz-btn--chico" href={`${base}/hospital/${i.id}`}>
                      Abrir
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {solicitudes > 0 && (
            <section className="fz-tarjeta hoy__caja" aria-labelledby="md-sol">
              <div className="fz-entre">
                <h2 className="fz-h2" id="md-sol">
                  Del sitio
                </h2>
                <Link className="fz-btn fz-btn--claro fz-btn--chico" href={`${rutaAdmin}/collections/solicitudes?where[estado][equals]=nueva`}>
                  Ver
                </Link>
              </div>
              <p className="fz-chico md__aviso--presente">{plural(solicitudes, 'solicitud de primera cita por atender', 'solicitudes de primera cita por atender')}</p>
            </section>
          )}
          {estetica && (
            <section className="fz-tarjeta hoy__caja" aria-labelledby="hoy-estetica">
              <div className="fz-entre">
                <h2 className="fz-h2" id="hoy-estetica">
                  {estetica.marca} · hoy
                </h2>
                <Link className="fz-btn fz-btn--claro fz-btn--chico" href={`${base}/estetica`}>
                  Abrir tablero
                </Link>
              </div>
              <p className={`fz-chico ${estetica.listas ? 'md__aviso--presente' : 'fz-tenue'}`}>
                {estetica.total === 0 ? 'No hay citas de estética hoy.' : estetica.listas ? `${plural(estetica.listas, 'lista', 'listas')} para recoger · ${plural(estetica.activas, 'activa', 'activas')}` : estetica.activas ? `${plural(estetica.activas, 'cita activa', 'citas activas')} en el tablero` : 'Todas entregadas.'}
              </p>
            </section>
          )}
          {puesta && (
            <p className="fz-chico fz-tenue md__nota">
              Puesta a punto: {puesta.listos} de {puesta.total} listos. <Link href={`${rutaAdmin}/puesta-a-punto?ver=pendientes`}>Ver qué falta</Link>
            </p>
          )}
          {modos && (
            <p className="fz-chico fz-tenue md__nota">
              Dinero y farmacia están en <b>Negocio</b>; catálogos y usuarios, en <Link href={`${rutaAdmin}/configuracion`}>Configuración</Link>
              {admin && (
                <>
                  {' '}
                  (incluye la <Link href={`${rutaAdmin}/puesta-a-punto`}>Puesta a punto</Link>)
                </>
              )}
              .
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}
