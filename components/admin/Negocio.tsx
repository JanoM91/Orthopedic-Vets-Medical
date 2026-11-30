import Link from 'next/link'
import React from 'react'

import { formatoMXN } from '../../lib/finanzas/reglas'
import type { Periodo, ResumenNegocio } from '../../lib/negocio'
import { fechaLarga } from '../../lib/whatsapp'
import SelectorModo from './SelectorModo'

/**
 * Inicio del modo «Negocio» (UX del médico, fase 1, nov-2026): cómo va la
 * clínica y la farmacia en el periodo, y lo que requiere una decisión. Lo
 * pinta components/admin/Tablero.tsx con `resumenNegocio()` (lib/negocio.ts).
 */

const PERIODO: Record<Periodo, string> = { hoy: 'Hoy', semana: '7 días', mes: 'Este mes' }
const pesos = (n: number) => formatoMXN(Math.round(n * 100))
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

type Decision = { clave: string; titulo: string; detalle: string; href: string; accion: string }

export default function Negocio({ r, rutaAdmin, nombre, modos }: { r: ResumenNegocio; rutaAdmin: string; nombre: string; modos: boolean }) {
  const base = { finanzas: `${rutaAdmin}/finanzas`, farmacia: `${rutaAdmin}/farmacia`, clinica: `${rutaAdmin}/clinica` }
  const fin = r.finanzas?.ok ? r.finanzas.datos : null
  const far = r.farmacia?.ok ? r.farmacia.datos : null
  const cli = r.clinica?.ok ? r.clinica.datos : null
  const fallas = [r.finanzas && !r.finanzas.ok && 'Finanzas', r.farmacia && !r.farmacia.ok && 'la farmacia', r.clinica && !r.clinica.ok && 'la clínica'].filter(Boolean) as string[]
  const cambio = fin && fin.anteriorCentavos > 0 ? Math.round(((fin.registradoCentavos - fin.anteriorCentavos) / fin.anteriorCentavos) * 100) : null
  const maxArea = fin ? Math.max(1, ...fin.porArea.map((a) => a.centavos)) : 1

  const decisiones: Decision[] = []
  if (far?.reorden) decisiones.push({ clave: 'reorden', titulo: 'Reabasto sugerido', detalle: plural(far.reorden, 'producto debajo del punto de reorden', 'productos debajo del punto de reorden'), href: `${base.farmacia}/alertas`, accion: 'Revisar' })
  if (far?.promociones) decisiones.push({ clave: 'promos', titulo: 'Promociones por caducidad', detalle: plural(far.promociones, 'propuesta', 'propuestas'), href: `${base.farmacia}/alertas`, accion: 'Revisar' })
  if (fin?.vencidos30) decisiones.push({ clave: 'vencidos', titulo: 'Cobros de más de 30 días', detalle: `${plural(fin.vencidos30, 'cobro', 'cobros')} · ${formatoMXN(fin.vencidos30Centavos)}`, href: `${base.finanzas}/pendientes?ver=por-cobrar-pagar`, accion: 'Ver' })
  if (fin?.sinComprobante) decisiones.push({ clave: 'comprobantes', titulo: 'Sin comprobante', detalle: plural(fin.sinComprobante, 'movimiento', 'movimientos'), href: `${base.finanzas}/pendientes`, accion: 'Ver' })
  if (far?.pedidosTienda) decisiones.push({ clave: 'pedidos', titulo: 'Pedidos de la tienda', detalle: plural(far.pedidosTienda, 'por atender', 'por atender'), href: `${base.farmacia}/pedidos`, accion: 'Ver' })
  if (far?.cierrePendiente) decisiones.push({ clave: 'cierre', titulo: 'Cierre del día de farmacia', detalle: 'Aún no se hace', href: `${base.farmacia}/cierre`, accion: 'Ver' })

  return (
    <div className="fz-app hoy ng">
      <header className="hoy__cabecera">
        <div>
          <p className="fz-eyebrow">{nombre ? `${nombre} · ` : ''}clínica y farmacia</p>
          <h1 className="fz-h1">Cómo va el negocio</h1>
          <p className="fz-tenue fz-chico hoy__bajada">{r.desde === r.hasta ? fechaLarga(r.desde) : `Del ${fechaLarga(r.desde)} al ${fechaLarga(r.hasta)}`}</p>
        </div>
        <div className="ng__controles">
          <nav className="fz-seg" aria-label="Periodo">
            {(Object.keys(PERIODO) as Periodo[]).map((k) => (
              <Link key={k} href={`${rutaAdmin}?periodo=${k}`} className={`fz-seg__op${r.periodo === k ? ' is-on' : ''}`} aria-current={r.periodo === k ? 'page' : undefined}>
                {PERIODO[k]}
              </Link>
            ))}
          </nav>
          {modos && <SelectorModo modo="negocio" rutaAdmin={rutaAdmin} />}
        </div>
      </header>

      {fallas.length > 0 && (
        <div className="fz-aviso fz-aviso--malo" role="status">
          <div>No se pudo leer {fallas.join(' ni ')}. Vuelve a cargar la página en un momento.</div>
        </div>
      )}

      <div className="fz-kpis hoy__cifras">
        {fin && (
          <Link className="fz-kpi" href={`${base.finanzas}/movimientos`}>
            <span className="fz-kpi__val">{formatoMXN(fin.registradoCentavos)}</span>
            <span className="fz-kpi__lbl">Entradas · {cambio == null ? 'sin periodo anterior' : `${cambio >= 0 ? '+' : ''}${cambio} % vs anterior`}</span>
          </Link>
        )}
        {fin && (
          <Link className={`fz-kpi${fin.porCobrar ? ' hoy__cifra--aviso' : ''}`} href={`${base.finanzas}/pendientes?ver=por-cobrar-pagar`}>
            <span className="fz-kpi__val">{formatoMXN(fin.porCobrarCentavos)}</span>
            <span className="fz-kpi__lbl">Por cobrar · {plural(fin.porCobrar, 'cobro', 'cobros')}</span>
          </Link>
        )}
        {far && (
          <Link className="fz-kpi" href={`${base.farmacia}/reportes`}>
            <span className="fz-kpi__val">{pesos(far.totalVendido)}</span>
            <span className="fz-kpi__lbl">Farmacia · {far.ventas === 0 ? 'sin ventas' : far.margenPorciento != null ? `margen ${far.margenPorciento} %` : plural(far.ventas, 'venta', 'ventas')}</span>
          </Link>
        )}
        {cli && (
          <Link className="fz-kpi" href={`${base.clinica}/agenda`}>
            <span className="fz-kpi__val">
              {cli.consultas} · {cli.cirugias}
            </span>
            <span className="fz-kpi__lbl">Citas atendidas · cirugías</span>
          </Link>
        )}
        {cli && (
          <Link className={`fz-kpi${cli.atrasadas ? ' hoy__cifra--aviso' : ''}`} href={`${base.clinica}/hospital`}>
            <span className="fz-kpi__val">{cli.internados}</span>
            <span className="fz-kpi__lbl">Internados{cli.rehabilitacion ? ` · ${plural(cli.rehabilitacion, 'plan de rehabilitación', 'planes de rehabilitación')}` : ''}</span>
          </Link>
        )}
      </div>

      <div className="ng__rejilla">
        {fin && (
          <section className="fz-tarjeta hoy__caja" aria-labelledby="ng-areas">
            <h2 className="fz-h2" id="ng-areas">
              Entradas por área
            </h2>
            {fin.porArea.length === 0 ? (
              <p className="fz-tenue hoy__vacio">Sin entradas en el periodo.</p>
            ) : (
              <ul className="ng__barras">
                {fin.porArea.slice(0, 8).map((a) => (
                  <li key={a.area}>
                    <span>{a.area}</span>
                    <span className="ng__pista" aria-hidden="true">
                      <span style={{ width: `${Math.max(3, Math.round((a.centavos / maxArea) * 100))}%` }} />
                    </span>
                    <b>{formatoMXN(a.centavos)}</b>
                  </li>
                ))}
              </ul>
            )}
            <p className="fz-chico fz-tenue">Cobrado del periodo: {formatoMXN(fin.cobradoCentavos)} de {formatoMXN(fin.registradoCentavos)}.</p>
          </section>
        )}
        {far && (
          <section className="fz-tarjeta hoy__caja" aria-labelledby="ng-farmacia">
            <h2 className="fz-h2" id="ng-farmacia">
              Farmacia
            </h2>
            <dl className="ng__lista">
              <div>
                <dt>Mostrador</dt>
                <dd>{pesos(far.mostrador)}</dd>
              </div>
              <div>
                <dt>Tienda en línea</dt>
                <dd>{pesos(far.tienda)}</dd>
              </div>
              <div>
                <dt>Más vendido</dt>
                <dd>{far.masVendido ?? '—'}</dd>
              </div>
              <div>
                <dt>Por caducar en 60 días</dt>
                <dd className={far.porCaducar ? 'ng--aviso' : ''}>
                  {plural(far.porCaducar, 'lote', 'lotes')}
                  {far.valorEnRiesgo != null && far.porCaducar ? ` · ${pesos(far.valorEnRiesgo)}` : ''}
                </dd>
              </div>
              <div>
                <dt>Alertas abiertas</dt>
                <dd className={far.alertas ? 'ng--aviso' : ''}>{far.alertas}</dd>
              </div>
            </dl>
            <Link className="fz-btn fz-btn--claro fz-btn--chico" href={`${base.farmacia}/reportes`}>
              Ver reportes
            </Link>
          </section>
        )}
        <section className="fz-tarjeta hoy__caja ng__decisiones" aria-labelledby="ng-dec">
          <h2 className="fz-h2" id="ng-dec">
            Requiere una decisión
          </h2>
          {decisiones.length === 0 ? (
            <p className="fz-tenue hoy__vacio">Nada por decidir ahora.</p>
          ) : (
            <ul className="hoy__pendientes">
              {decisiones.map((d) => (
                <li key={d.clave}>
                  <Link href={d.href} className="hoy__pendiente">
                    <span className="hoy__pendiente-texto">
                      <b>{d.titulo}</b>
                      <span className="fz-chico fz-tenue"> · {d.detalle}</span>
                    </span>
                    <span aria-hidden="true" className="hoy__flecha">
                      ›
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
