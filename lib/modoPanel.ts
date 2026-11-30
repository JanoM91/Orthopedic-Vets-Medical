import type { Modulos } from './modulos'
import type { Permisos } from './permisosBase'
import { usaFarmacia } from './permisosBase'

/**
 * MODOS DEL PANEL (UX del médico, fase 1, nov-2026; lienzo «OVM · Experiencia
 * del médico», decisión de Jano: «adelante con las recomendaciones»).
 *
 * Quien atiende pacientes y además ve el negocio (el dueño médico) tiene dos
 * sombreros. En vez de ver todo a la vez, cambia de modo con un botón:
 *   - «consulta»: Mi día, Agenda, Pacientes y Hospital;
 *   - «negocio»: Resumen (clínica + farmacia), Finanzas, Farmacia y Mostrador.
 * Los catálogos de Payload salen del menú diario y viven en Configuración
 * (/admin/configuracion) en los dos modos.
 *
 * Quién tiene modos:
 *   - consulta: Clínica encendida y «Escribir expediente» (médicos);
 *   - negocio: superadmin, quien administra usuarios, quien ve utilidad o
 *     saldos en Finanzas, o los reportes de la Farmacia (dueño, socios).
 * Con los dos, el modo se guarda en la cookie `ovm-modo` (por aparato). Con
 * uno solo, ese. Sin ninguno (recepción, farmacia, estilista), `null`: el
 * panel queda como antes.
 */
export type Modo = 'consulta' | 'negocio'
export const COOKIE_MODO = 'ovm-modo'

export type EstadoModo = { modo: Modo | null; disponibles: Modo[] }

export function consultaDisponible(p: Permisos, m: Modulos): boolean {
  return m.clinica && (p.superadmin || p.clinica.escribirExpediente)
}

export function negocioDisponible(p: Permisos, m: Modulos): boolean {
  return p.superadmin || p.gestionarUsuarios || p.fin.verUtilidad || p.fin.verSaldos || (m.farmacia && usaFarmacia(p) && p.farmacia.reportes)
}

export function estadoModo(p: Permisos, m: Modulos, cookie: string | null | undefined): EstadoModo {
  const disponibles: Modo[] = []
  if (consultaDisponible(p, m)) disponibles.push('consulta')
  if (negocioDisponible(p, m)) disponibles.push('negocio')
  if (!disponibles.length) return { modo: null, disponibles }
  const pedido = cookie === 'negocio' || cookie === 'consulta' ? cookie : null
  return { modo: pedido && disponibles.includes(pedido) ? pedido : disponibles[0], disponibles }
}
