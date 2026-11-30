import type { PayloadRequest, Where } from 'payload'

import { contextoDesdeReq as contextoFinanzas, listar, pendientes } from './finanzas/servicio'
import { catalogo as catalogoFarmacia, contextoDesdeReq as contextoFarmacia } from './farmacia/servicio'
import { reporte } from './farmacia/reportes'
import { resumenHospital } from './clinica/hospital'
import { diaLocal } from './localTime'
import type { Modulos } from './modulos'
import type { Permisos } from './permisosBase'
import { usaFarmacia, usaFinanzas } from './permisosBase'

/**
 * RESUMEN DEL NEGOCIO (modo «Negocio», UX del médico fase 1, nov-2026).
 *
 * Solo LEE servicios que ya existen, con los permisos de quien consulta:
 *   - Finanzas: `listar()` del periodo (y del periodo anterior, para comparar)
 *     y `pendientes()` (lo que falta por cobrar). Lo que el rol no ve no entra.
 *   - Farmacia: reportes de ventas, productos (margen solo con «Ver costos»)
 *     y caducidades a 60 días, y el resumen de hoy (alertas, reorden,
 *     promociones, pedidos de la tienda).
 *   - Clínica: citas finalizadas del periodo, cirugías (citas con presupuesto)
 *     y hospital.
 * Cada bloque falla por separado: si una fuente no responde, ese bloque se
 * pinta con aviso y lo demás sale igual. Nunca escribe nada.
 */

export type Periodo = 'hoy' | 'semana' | 'mes'
export const PERIODOS: Periodo[] = ['hoy', 'semana', 'mes']

const sumar = (dia: string, n: number) => {
  const [y, m, d] = dia.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

export function rangoDe(periodo: Periodo, hoy: string): { desde: string; hasta: string; antes: { desde: string; hasta: string } } {
  if (periodo === 'hoy') return { desde: hoy, hasta: hoy, antes: { desde: sumar(hoy, -7), hasta: sumar(hoy, -7) } }
  if (periodo === 'semana') return { desde: sumar(hoy, -6), hasta: hoy, antes: { desde: sumar(hoy, -13), hasta: sumar(hoy, -7) } }
  const desde = `${hoy.slice(0, 8)}01`
  const dias = Number(hoy.slice(8, 10)) - 1
  const finAntes = sumar(desde, -1)
  const desdeAntes = `${finAntes.slice(0, 8)}01`
  return { desde, hasta: hoy, antes: { desde: desdeAntes, hasta: sumar(desdeAntes, Math.min(dias, Number(finAntes.slice(8, 10)) - 1)) } }
}

type Bloque<T> = { ok: true; datos: T } | { ok: false } | null

export type ResumenNegocio = {
  periodo: Periodo
  desde: string
  hasta: string
  finanzas: Bloque<{
    registradoCentavos: number
    cobradoCentavos: number
    anteriorCentavos: number
    porCobrarCentavos: number
    porCobrar: number
    vencidos30: number
    vencidos30Centavos: number
    sinComprobante: number
    porArea: { area: string; centavos: number }[]
  }>
  farmacia: Bloque<{
    totalVendido: number
    ventas: number
    mostrador: number
    tienda: number
    margenPorciento: number | null
    masVendido: string | null
    porCaducar: number
    valorEnRiesgo: number | null
    alertas: number
    reorden: number
    promociones: number
    pedidosTienda: number
    cierrePendiente: boolean
  }>
  clinica: Bloque<{ consultas: number; cirugias: number; internados: number; atrasadas: number; rehabilitacion: number }>
}

async function intentar<T>(fn: () => Promise<T>): Promise<Bloque<T>> {
  try {
    return { ok: true, datos: await fn() }
  } catch {
    return { ok: false }
  }
}

const numero = (v: unknown): number => (typeof v === 'number' ? v : Number(v) || 0)

export async function resumenNegocio(req: PayloadRequest, p: Permisos, m: Modulos, periodo: Periodo): Promise<ResumenNegocio> {
  const hoy = diaLocal(new Date())
  const r = rangoDe(periodo, hoy)

  const finanzas: ResumenNegocio['finanzas'] = usaFinanzas(p)
    ? await intentar(async () => {
        const ctx = await contextoFinanzas(req)
        if (!ctx) throw new Error('sin sesión')
        const [lista, antes, pend] = await Promise.all([listar(ctx, { desde: r.desde, hasta: r.hasta, tipo: 'entrada' }), listar(ctx, { desde: r.antes.desde, hasta: r.antes.hasta, tipo: 'entrada' }), pendientes(ctx)])
        const entradas = lista.filas.filter((x) => !x.anulada)
        const areas = new Map<string, number>()
        for (const x of entradas) {
          const a = x.actividad?.nombre ?? (x.asignacion === 'general' ? 'General' : 'Sin área')
          areas.set(a, (areas.get(a) ?? 0) + x.totalCentavos)
        }
        const porCobrar = pend.porCobrarOPagar.filter((x) => x.tipo === 'entrada')
        const limite = sumar(hoy, -30)
        const vencidos = porCobrar.filter((x) => x.fechaReal < limite)
        return {
          registradoCentavos: entradas.reduce((a, x) => a + x.totalCentavos, 0),
          cobradoCentavos: entradas.reduce((a, x) => a + x.pagadoCentavos, 0),
          anteriorCentavos: antes.filas.filter((x) => !x.anulada).reduce((a, x) => a + x.totalCentavos, 0),
          porCobrarCentavos: porCobrar.reduce((a, x) => a + x.pendienteCentavos, 0),
          porCobrar: porCobrar.length,
          vencidos30: vencidos.length,
          vencidos30Centavos: vencidos.reduce((a, x) => a + x.pendienteCentavos, 0),
          sinComprobante: pend.sinComprobante.length,
          porArea: [...areas.entries()].map(([area, centavos]) => ({ area, centavos })).sort((a, b) => b.centavos - a.centavos),
        }
      })
    : null

  const farmacia: ResumenNegocio['farmacia'] =
    m.farmacia && usaFarmacia(p) && (p.superadmin || p.farmacia.reportes)
      ? await intentar(async () => {
          const ctx = await contextoFarmacia(req)
          if (!ctx) throw new Error('sin sesión')
          const [ventas, productos, caducidades, cat] = await Promise.all([
            reporte(ctx, 'ventas', { desde: r.desde, hasta: r.hasta }),
            reporte(ctx, 'productos', { desde: r.desde, hasta: r.hasta }),
            reporte(ctx, 'caducidades', { desde: hoy, hasta: sumar(hoy, 60) }),
            catalogoFarmacia(ctx),
          ])
          const ind = (rep: typeof ventas, etiqueta: string) => rep.indicadores.find((x) => x.etiqueta === etiqueta)?.valor
          const top = [...productos.filas].sort((a, b) => numero(b.importe) - numero(a.importe))[0]
          const margen = ind(productos, 'Margen %')
          const riesgo = ind(caducidades, 'Valor en riesgo (al costo)')
          return {
            totalVendido: numero(ind(ventas, 'Total vendido')),
            ventas: numero(ind(ventas, 'Ventas')),
            mostrador: ventas.filas.reduce((a, f) => a + numero(f.mostrador), 0),
            tienda: ventas.filas.reduce((a, f) => a + numero(f.tienda), 0),
            margenPorciento: margen == null ? null : numero(margen),
            masVendido: top ? String(top.producto ?? '') || null : null,
            porCaducar: caducidades.filas.length,
            valorEnRiesgo: riesgo == null ? null : numero(riesgo),
            alertas: cat.hoy.alertasAbiertas,
            reorden: cat.hoy.reordenPropuestos,
            promociones: cat.hoy.promocionesPropuestas,
            pedidosTienda: cat.hoy.pedidosTienda,
            cierrePendiente: cat.hoy.cierrePendiente,
          }
        })
      : null

  const clinica: ResumenNegocio['clinica'] =
    m.clinica && (p.superadmin || p.clinica.agenda || p.clinica.verExpediente)
      ? await intentar(async () => {
          const rango: Where[] = [{ dia: { greater_than_equal: r.desde } }, { dia: { less_than_equal: r.hasta } }, { estado: { equals: 'finalizada' } }]
          const [consultas, cirugias, hosp, rehab] = await Promise.all([
            req.payload.count({ collection: 'citas', overrideAccess: true, where: { and: rango } }),
            req.payload.count({ collection: 'citas', overrideAccess: true, where: { and: [...rango, { presupuesto: { exists: true } }] } }),
            resumenHospital(req.payload),
            req.payload.count({ collection: 'reh-planes', overrideAccess: true, where: { estado: { equals: 'activo' } } }),
          ])
          return { consultas: consultas.totalDocs, cirugias: cirugias.totalDocs, internados: hosp.internados, atrasadas: hosp.atrasadas, rehabilitacion: rehab.totalDocs }
        })
      : null

  return { periodo, desde: r.desde, hasta: r.hasta, finanzas, farmacia, clinica }
}
