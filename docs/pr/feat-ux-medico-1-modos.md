# UX del médico · fase 1: modos Consulta y Negocio

## Qué cambia

- **Botón Consulta | Negocio** arriba del menú y en el inicio. Solo lo ve quien atiende pacientes («Escribir expediente») y además ve el negocio (superadmin, quien administra usuarios, quien ve saldos o utilidad en Finanzas o los reportes de la farmacia). El aparato recuerda el modo (cookie `ovm-modo`).
- **Modo Consulta:**
  - menú con Mi día, Agenda, Pacientes y Hospital y rehabilitación;
  - el inicio ya no muestra ventas, cobros ni pendientes de farmacia.
- **Modo Negocio:**
  - menú con Resumen, Finanzas, Farmacia y Mostrador;
  - el inicio es **«Cómo va el negocio»**: entradas del periodo contra el anterior, por cobrar, ventas y margen de la farmacia, citas atendidas y cirugías, internados, entradas por área, detalle de farmacia (mostrador, tienda, más vendido, por caducar, alertas) y **«Requiere una decisión»** (reabasto, promociones, cobros de más de 30 días, sin comprobante, pedidos, cierre);
  - periodo: Hoy, 7 días o Este mes.
- **Configuración** (`/admin/configuracion`): los catálogos de Payload salen del menú diario y se juntan ahí por grupo. Solo aparece lo que cada quien puede abrir.
- **Rol sugerido «Socio»:** ve el resumen, Finanzas y los reportes de la farmacia. No registra, no corrige y no ve pacientes.
- **Quién no cambia:** recepción, farmacia y estilistas no tienen modos; su panel queda igual.
- **Médico del equipo:** su inicio es «Mi día» (antes lo mandaba a la captura de Finanzas) y conserva Finanzas en el menú.

## Por qué

Lienzo «OVM · Experiencia del médico» (29-nov-2026): el Dr. Joni veía a la vez más de 30 lugares a donde ir. Jano: «adelante con las recomendaciones, desarrolla e implementa». Primer paso del orden recomendado: dos modos y menú.

## Cómo probarlo (vista previa de Vercel)

1. Entra como dueño o superadmin: arranca en **Consulta** con «Mi día» y el menú corto. Abre «Configuración» al final del menú.
2. Toca **Negocio**: el inicio cambia a «Cómo va el negocio». Prueba Hoy, 7 días y Este mes.
3. Entra con recepción: su panel queda como antes.

## Base de datos y variables

- Sin migraciones ni variables nuevas.
- El rol «Socio» solo se crea solo en instalaciones nuevas (arranque de roles). En una instalación con roles ya creados, hay que crearlo a mano en Sistema → Roles; el manual del equipo dice cómo.

## Verificación hecha

- `npx tsc --noEmit` y `npm run build` sin errores; `npm run lint` con 0 errores.
- Pruebas sobre Postgres local vacío con la app en modo producción: `test:clinica` 214/214, `test:estetica` 90/90, `test:paquetes` 48/48, `test:cirugia` 148/148 y la nueva `test:modos` 18/18 (modos por rol, cookie, periodo, Configuración, recepción sin cambios, médico del equipo, socio sin pacientes ni registro).
- Playwright a 1280 y 390 px (Consulta, menú abierto, Negocio, Configuración): sin errores ni desbordes.

## Riesgos y pendientes

- El modo vive por aparato (cookie), no por usuario.
- Siguientes fases: «Mi día» con su línea del día y la bandeja «Para tu firma» (fase 2); registro de cirugía al terminar (fase 3).

## Documentación actualizada

- `CLAUDE.md` y `docs/MANUAL-EQUIPO.md`.
- Este archivo.
