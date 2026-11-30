/**
 * Prueba de los MODOS del panel (UX del médico, fase 1, nov-2026) contra la app
 * corriendo con una base Postgres LOCAL (nunca la de producción).
 *
 *   npm run start
 *   npm run test:clinica          (deja superadmin, roles sugeridos, médico y recepción)
 *   node scripts/probarModos.mjs [http://localhost:3000]
 */
const BASE = process.argv[2] || 'http://localhost:3000'
const PASS = 'Prueba-123456'

let fallas = 0
let total = 0
function ok(cond, texto, extra) {
  total++
  if (cond) console.log(`  ✓ ${texto}`)
  else {
    fallas++
    console.log(`  ✗ ${texto}${extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 300) : ''}`)
  }
}

async function entrar(email) {
  const r = await fetch(`${BASE}/api/users/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password: PASS }) })
  const c = (r.headers.getSetCookie?.() || []).map((x) => x.split(';')[0]).find((x) => x.startsWith('payload-token='))
  return c ?? null
}
async function pagina(cookie, ruta, modo) {
  const r = await fetch(BASE + ruta, { headers: { cookie: [cookie, modo ? `ovm-modo=${modo}` : ''].filter(Boolean).join('; ') }, redirect: 'manual' })
  return { status: r.status, destino: r.headers.get('location'), html: r.status === 200 ? await r.text() : '' }
}
async function api(cookie, metodo, ruta, cuerpo) {
  const r = await fetch(BASE + ruta, { method: metodo, headers: { cookie, 'content-type': 'application/json' }, body: cuerpo ? JSON.stringify(cuerpo) : undefined })
  return { status: r.status, data: await r.json().catch(() => null) }
}

async function main() {
  console.log('\nDueño (superadmin): dos modos')
  const admin = await entrar('prueba-superadmin@ejemplo.mx')
  ok(Boolean(admin), 'Superadmin entra (corre antes test:clinica)')
  let r = await pagina(admin, '/admin')
  ok(r.status === 200 && r.html.includes('Mi día') && r.html.includes('mx-modo') && !r.html.includes('Cómo va el negocio'), 'Sin cookie arranca en Consulta: «Mi día» y el botón de modo', r.status)
  ok(r.html.includes('aside.nav .nav-group{display:none}') && r.html.includes('Configuración'), 'En modo, los catálogos salen del menú y aparece Configuración')
  ok(!r.html.includes('Registrar gasto') && !r.html.includes('Ventas de mostrador hoy'), 'En Consulta no aparece dinero ni mostrador en el inicio')
  r = await pagina(admin, '/admin', 'negocio')
  ok(r.status === 200 && r.html.includes('Cómo va el negocio') && r.html.includes('Requiere una decisión') && r.html.includes('Entradas por área'), 'Con la cookie «negocio»: resumen del negocio', r.status)
  ok(r.html.includes('>Resumen<') && r.html.includes('>Finanzas<') && !r.html.includes('>Mi día<'), 'Menú de Negocio: Resumen y Finanzas, sin «Mi día»')
  r = await pagina(admin, '/admin?periodo=mes', 'negocio')
  ok(r.status === 200 && /is-on[^>]*>Este mes/.test(r.html), 'El periodo se elige con ?periodo=')
  r = await pagina(admin, '/admin', 'algo-raro')
  ok(r.status === 200 && r.html.includes('Mi día'), 'Una cookie desconocida cae en Consulta')
  r = await pagina(admin, '/admin/configuracion')
  ok(r.status === 200 && r.html.includes('Configuración') && r.html.includes('/admin/collections/servicios') && r.html.includes('Puesta a punto') && r.html.includes('/admin/collections/users'), 'Configuración junta los catálogos por grupo', r.status)

  console.log('\nRoles')
  const rec = await entrar('recepcion@ejemplo.mx')
  r = await pagina(rec, '/admin', 'negocio')
  ok((r.status === 307 && /\/admin\/finanzas/.test(r.destino ?? '')) || (r.status === 200 && !r.html.includes('Cómo va el negocio') && !r.html.includes('mx-modo')), 'Recepción no tiene modos: su inicio queda como antes (va a su captura de Finanzas)', { s: r.status, d: r.destino })
  r = await pagina(rec, '/admin/clinica', 'negocio')
  ok(r.status === 200 && !r.html.includes('aside.nav .nav-group{display:none}') && !r.html.includes('mx-modo__op'), 'Ni su menú cambia', r.status)
  const med = await entrar('medico@ejemplo.mx')
  r = await pagina(med, '/admin')
  ok(r.status === 200 && r.html.includes('Mi día') && !r.html.includes('mx-modo__op'), 'Médico del equipo: entra a «Mi día» (antes iba a Finanzas) y sin botón de Negocio', { s: r.status, d: r.destino })
  r = await pagina(med, '/admin', 'negocio')
  ok(r.status === 200 && !r.html.includes('Cómo va el negocio'), 'El médico no abre Negocio aunque traiga la cookie')
  ok(r.html.includes('>Finanzas<'), 'Conserva su acceso a Finanzas desde el menú')

  const roles = (await api(admin, 'GET', '/api/roles?limit=50&depth=0')).data?.docs ?? []
  const socio = roles.find((x) => x.nombre === 'Socio')
  ok(socio && socio.finanzas?.ver === 'todos' && !socio.finanzas?.registrar && socio.farmacia?.reportes && !socio.farmacia?.vender && !socio.clinica?.verPacientes, 'Rol sugerido «Socio»: ve Finanzas y reportes, no registra ni ve pacientes', socio)
  if (socio) {
    const correo = `socio${Date.now().toString().slice(-6)}@ejemplo.mx`
    await api(admin, 'POST', '/api/users', { email: correo, password: PASS, name: 'Socio de prueba', rolDeAcceso: socio.id })
    const s = await entrar(correo)
    r = await pagina(s, '/admin')
    ok(r.status === 200 && r.html.includes('Cómo va el negocio') && !r.html.includes('Mi día') && !r.html.includes('mx-modo__op'), 'El socio entra directo al resumen del negocio, sin modo Consulta', { s: r.status, d: r.destino })
    const m = await api(s, 'GET', '/api/clinica/buscar?q=a')
    ok(m.status === 403 || m.status === 401, 'El socio no busca pacientes', m.status)
    const f = await api(s, 'POST', '/api/finanzas/operaciones', { tipo: 'gasto', importe: '10', fechaReal: '2026-11-01', concepto: 'x' })
    ok(f.status === 403 || f.status === 400, 'El socio no registra en Finanzas', f.status)
  }

  console.log('\nMi día (fase 2)')
  r = await pagina(med, '/admin')
  ok(r.html.includes('Para tu firma') && r.html.includes('Internados') && r.html.includes('Pasar ronda'), 'Mi día trae «Para tu firma» e «Internados»')
  const buscar = await api(med, 'GET', '/api/clinica/buscar?q=a')
  const mascota = buscar.data?.mascotas?.[0]
  if (mascota) {
    const n = await api(med, 'POST', `/api/clinica/mascotas/${mascota.id}/notas`, { titulo: 'Borrador para Mi día', tipo: 'consulta', subjetivo: 'Prueba' })
    ok(n.status === 201, 'El médico deja una nota en borrador', n.status)
    r = await pagina(med, '/admin')
    ok(r.html.includes(`Nota de ${mascota.nombre} sin firmar`) && r.html.includes(`/admin/clinica/mascotas/${mascota.id}?ver=notas`), 'La nota sin firmar aparece en «Para tu firma» con su liga')
    r = await pagina(admin, '/admin')
    ok(r.html.includes(`Nota de ${mascota.nombre} sin firmar`), 'El superadmin ve las notas sin firmar de todos')
    r = await pagina(rec, '/admin/clinica/agenda?cita=1', null)
    ok(r.status === 200, 'La agenda acepta ?cita= (abre la cita elegida)', r.status)
  }

  console.log('\nConsulta de hoy y puesta a punto (fase 4)')
  r = await pagina(admin, '/admin/puesta-a-punto')
  ok(r.status === 200 && r.html.includes('Cirugía y rehabilitación') && r.html.includes('Quirófano en la agenda') && r.html.includes('Ejercicios de rehabilitación'), 'Puesta a punto revisa el quirófano y los ejercicios de rehabilitación', r.status)
  if (mascota) {
    r = await pagina(med, `/admin/clinica/mascotas/${mascota.id}?ver=hoy`)
    ok(r.status === 200, 'El expediente abre con ?ver=hoy (Consulta de hoy)', r.status)
  }

  console.log(`\n${total - fallas}/${total} correctas`)
  process.exit(fallas ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
