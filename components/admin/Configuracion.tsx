import type { AdminViewServerProps, PayloadRequest } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'

import { permisosDe } from '../../lib/permisos'

/**
 * Configuración (UX del médico, fase 1, nov-2026): los catálogos y ajustes que
 * antes estaban en el menú de todos los días (grupos de Payload) viven aquí,
 * agrupados igual que en el menú. Solo aparece lo que la persona puede abrir
 * (`visibleEntities` + permisos de lectura de Payload). No cambia ningún
 * permiso: las mismas pantallas, en otro lugar.
 */

type Entrada = { href: string; texto: string; grupo: string; orden: number }

const ORDEN_GRUPOS = ['Clínica', 'Farmacia', 'Finanzas', 'Sistema']

function texto(v: unknown, respaldo: string): string {
  if (typeof v === 'string') return v
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    return String(o.es ?? o.en ?? Object.values(o)[0] ?? respaldo)
  }
  return respaldo
}

export default async function VistaConfiguracion({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const req = initPageResult.req as PayloadRequest
  const rutaAdmin = req.payload.config.routes.admin || '/admin'
  if (!req.user) redirect(`${rutaAdmin}/login?redirect=${encodeURIComponent(`${rutaAdmin}/configuracion`)}`)
  const esEquipo = (req.user as { collection?: string }).collection === 'users'
  const p = esEquipo ? await permisosDe(req) : null
  const perm = initPageResult.permissions
  const visibles = initPageResult.visibleEntities

  const entradas: Entrada[] = []
  for (const c of req.payload.config.collections) {
    if (!visibles.collections.includes(c.slug) || !perm?.collections?.[c.slug]?.read) continue
    entradas.push({ href: `${rutaAdmin}/collections/${c.slug}`, texto: texto(c.labels?.plural, c.slug), grupo: texto(c.admin?.group, 'Otros'), orden: 0 })
  }
  for (const g of req.payload.config.globals) {
    if (!visibles.globals.includes(g.slug) || !perm?.globals?.[g.slug]?.read) continue
    entradas.push({ href: `${rutaAdmin}/globals/${g.slug}`, texto: texto(g.label, g.slug), grupo: texto(g.admin?.group, 'Otros'), orden: 1 })
  }
  if (p?.clinica.importar) entradas.push({ href: `${rutaAdmin}/clinica/importar`, texto: 'Importar pacientes', grupo: 'Clínica', orden: 2 })
  if (p?.gestionarUsuarios) entradas.push({ href: `${rutaAdmin}/puesta-a-punto`, texto: 'Puesta a punto', grupo: 'Sistema', orden: -1 })

  const grupos = [...new Set(entradas.map((e) => e.grupo))].sort((a, b) => (ORDEN_GRUPOS.indexOf(a) + 1 || 99) - (ORDEN_GRUPOS.indexOf(b) + 1 || 99) || a.localeCompare(b))

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={req.payload}
      /* Sin `req`, el menú no lee la preferencia `nav` y abre todos los grupos. */
      req={req}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={req.user || undefined}
      visibleEntities={initPageResult.visibleEntities}
    >
      <Gutter>
        <div className="fz-app cfg">
          <header>
            <h1 className="fz-h1">Configuración</h1>
            <p className="fz-tenue fz-chico">Catálogos y ajustes. Se configuran una vez; por eso no están en el menú de todos los días.</p>
          </header>
          {entradas.length === 0 ? (
            <div className="fz-aviso fz-aviso--info">
              <div>Tu rol no tiene catálogos que configurar.</div>
            </div>
          ) : (
            <div className="cfg__rejilla">
              {grupos.map((g) => (
                <section key={g} className="fz-tarjeta cfg__grupo" aria-labelledby={`cfg-${g}`}>
                  <h2 className="fz-h2" id={`cfg-${g}`}>
                    {g}
                  </h2>
                  <ul>
                    {entradas
                      .filter((e) => e.grupo === g)
                      .sort((a, b) => a.orden - b.orden || a.texto.localeCompare(b.texto, 'es'))
                      .map((e) => (
                        <li key={e.href}>
                          <Link href={e.href}>{e.texto}</Link>
                        </li>
                      ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </Gutter>
    </DefaultTemplate>
  )
}
