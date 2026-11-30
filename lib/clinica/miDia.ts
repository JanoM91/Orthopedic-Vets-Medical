import { folioParaId } from '../../collections/clinica/acceso'
import { diaLocal } from '../localTime'
import { agendaDelDia } from './agenda'
import { tableroHospital, type InternamientoBreve } from './hospital'
import { type Ctx, ErrorClinica, idDe } from './servicio'

/**
 * «MI DÍA» (UX del médico, fase 2, nov-2026): el inicio del modo Consulta.
 * Junta lo que el médico tiene hoy, por hora, con UNA acción por tarjeta, y
 * lo que solo él puede cerrar («Para tu firma»). Solo lee servicios que ya
 * existen (`agendaDelDia`, `tableroHospital`) y conteos; no escribe nada.
 *
 * «Para tu firma» con «Escribir expediente»:
 *   - notas en borrador (las suyas; el superadmin ve todas);
 *   - presupuestos de cirugía en borrador (los suyos; superadmin, todos);
 *   - hojas quirúrgicas abiertas de días anteriores;
 *   - internados sin parte para el tutor hoy.
 */

export type TipoFila = 'consulta' | 'cirugia' | 'rehabilitacion' | 'estetica'
export type FilaMiDia = {
  citaId: number
  hora: string
  tipo: TipoFila
  mascota: { id: number; nombre: string; especie: string; foto: string | null; alertas: string[] }
  servicio: string
  tutor: string | null
  estado: string
  /** Texto corto del estado para el médico («Ya llegó», «En consulta», «Hecha»). */
  aviso: string
  accion: { texto: string; ruta: string } | null
}
export type FirmaPendiente = { clave: string; texto: string; detalle: string; ruta: string; accion: string }
export type MiDia = {
  dia: string
  abierto: boolean
  filas: FilaMiDia[]
  cuenta: { citas: number; enClinica: number; cirugias: number; rehabilitacion: number; hechas: number }
  internados: InternamientoBreve[]
  paraFirmar: FirmaPendiente[]
}

const AVISO: Record<string, string> = { solicitada: 'Por confirmar', confirmada: 'Confirmada', llegada: 'Ya llegó', atencion: 'En consulta', finalizada: 'Hecha' }

export async function miDia(ctx: Ctx): Promise<MiDia> {
  const p = ctx.p.clinica
  if (!(p.agenda || p.verExpediente)) throw new ErrorClinica(403, 'Tu rol no incluye la agenda ni el expediente.')
  const hoy = ctx.hoy
  const [agenda, hospital] = await Promise.all([
    p.agenda ? agendaDelDia(ctx, hoy) : Promise.resolve(null),
    p.verExpediente || p.agenda ? tableroHospital(ctx).catch(() => null) : Promise.resolve(null),
  ])
  const citas = (agenda?.citas ?? []).filter((c) => c.estado !== 'cancelada' && c.estado !== 'no_asistio')

  /* Planes de rehabilitación activos de las mascotas de hoy: su cita es una sesión. */
  const ids = [...new Set(citas.map((c) => c.mascota.id))]
  const planes = ids.length ? await ctx.payload.find({ collection: 'reh-planes', depth: 0, pagination: false, overrideAccess: true, where: { and: [{ mascota: { in: ids } }, { estado: { equals: 'activo' } }] } }) : { docs: [] }
  const planPorMascota = new Map(planes.docs.map((x) => [idDe(x.mascota)!, x]))

  const filas: FilaMiDia[] = citas.map((c) => {
    const plan = planPorMascota.get(c.mascota.id)
    const tipo: TipoFila = c.presupuesto ? 'cirugia' : c.estetica ? 'estetica' : plan && (!idDe(plan.servicio) || idDe(plan.servicio) === c.servicio.id) ? 'rehabilitacion' : 'consulta'
    const presente = c.estado === 'llegada' || c.estado === 'atencion'
    let accion: FilaMiDia['accion'] = null
    if (tipo === 'rehabilitacion' && plan && (presente || c.estado === 'finalizada')) accion = { texto: c.estado === 'finalizada' ? 'Ver plan' : 'Registrar sesión', ruta: `rehabilitacion/${plan.id}?cita=${c.id}` }
    else if (tipo === 'cirugia') accion = { texto: presente ? 'Abrir hoja quirúrgica' : 'Ver caso', ruta: presente ? `agenda?dia=${hoy}&cita=${c.id}` : `mascotas/${c.mascota.id}?ver=cirugia` }
    else if (tipo === 'estetica') accion = { texto: 'Ver en estética', ruta: 'estetica' }
    else if (presente) accion = { texto: 'Abrir consulta', ruta: `mascotas/${c.mascota.id}?ver=${p.escribirExpediente ? 'hoy' : 'notas'}` }
    else if (c.estado === 'finalizada') accion = p.verExpediente ? { texto: 'Ver expediente', ruta: `mascotas/${c.mascota.id}` } : null
    else accion = { texto: 'Ver cita', ruta: `agenda?dia=${hoy}&cita=${c.id}` }
    return {
      citaId: c.id,
      hora: c.horaInicio,
      tipo,
      mascota: { id: c.mascota.id, nombre: c.mascota.nombre, especie: c.mascota.especie, foto: c.mascota.foto, alertas: c.mascota.alertas },
      servicio: c.servicio.nombre,
      tutor: c.cliente?.nombre ?? null,
      estado: c.estado,
      aviso: tipo === 'cirugia' && c.estado === 'confirmada' ? 'Presupuesto firmado' : (AVISO[c.estado] ?? c.estado),
      accion,
    }
  })

  /* Para tu firma: lo que solo el médico cierra. */
  const paraFirmar: FirmaPendiente[] = []
  if (p.escribirExpediente) {
    const mio = ctx.p.superadmin ? [] : [{ autor: { equals: ctx.user.id } }]
    const [notas, presupuestos, hojas] = await Promise.all([
      ctx.payload.find({ collection: 'mas-notas', depth: 1, limit: 20, sort: 'fecha', overrideAccess: true, where: { and: [{ estado: { equals: 'borrador' } }, ...mio] } }),
      ctx.payload.find({ collection: 'cir-presupuestos', depth: 1, limit: 10, overrideAccess: true, where: { and: [{ estado: { equals: 'borrador' } }, ...(ctx.p.superadmin ? [] : [{ medico: { equals: ctx.user.id } }])] } }),
      ctx.payload.find({ collection: 'cir-hojas', depth: 1, limit: 10, overrideAccess: true, where: { estado: { equals: 'abierta' } } }),
    ])
    const nombre = (m: unknown) => (m && typeof m === 'object' ? String((m as { nombre?: string }).nombre ?? '') : '')
    for (const n of notas.docs) paraFirmar.push({ clave: `nota-${n.id}`, texto: `Nota de ${nombre(n.mascota)} sin firmar`, detalle: /^\d{4}-\d{2}-\d{2}/.test(String(n.fecha)) ? `del ${String(n.fecha).slice(8, 10)}/${String(n.fecha).slice(5, 7)}` : 'borrador', ruta: `mascotas/${idDe(n.mascota)}?ver=notas`, accion: 'Firmar' })
    for (const x of presupuestos.docs) paraFirmar.push({ clave: `pre-${x.id}`, texto: `Presupuesto de ${nombre(x.mascota)} por enviar`, detalle: `${folioParaId('PRE', x.id)} · ${x.procedimiento}`, ruta: `mascotas/${idDe(x.mascota)}?ver=cirugia`, accion: 'Revisar' })
    for (const h of hojas.docs.filter((x) => diaLocal(new Date(x.createdAt)) < hoy)) paraFirmar.push({ clave: `hoja-${h.id}`, texto: `Hoja quirúrgica de ${nombre(h.mascota)} sin cerrar`, detalle: folioParaId('HQ', h.id), ruta: `cirugia/${h.id}`, accion: 'Cerrar' })
    for (const i of hospital?.internados ?? []) if (!i.ultimoParte || i.ultimoParte < hoy) paraFirmar.push({ clave: `parte-${i.id}`, texto: `Parte del día de ${i.mascota.nombre}`, detalle: 'El tutor aún no recibe noticias hoy', ruta: `hospital/${i.id}`, accion: 'Escribir' })
  }

  return {
    dia: hoy,
    abierto: Boolean(agenda?.abierto),
    filas,
    cuenta: {
      citas: filas.length,
      enClinica: filas.filter((f) => f.estado === 'llegada' || f.estado === 'atencion').length,
      cirugias: filas.filter((f) => f.tipo === 'cirugia').length,
      rehabilitacion: filas.filter((f) => f.tipo === 'rehabilitacion').length,
      hechas: filas.filter((f) => f.estado === 'finalizada').length,
    },
    internados: hospital?.internados ?? [],
    paraFirmar,
  }
}
