# UX del médico · fase 2: Mi día

> Sale de `feat/ux-medico-1-modos`: mergea primero ese PR.

## Qué cambia

- **El inicio del modo Consulta es «Mi día»:**
  - las citas de hoy por hora, cada una con **un** botón según el caso:
    - consulta: «Abrir consulta» cuando ya llegó, «Ver cita» si no;
    - rehabilitación: «Registrar sesión», si la mascota tiene plan activo;
    - cirugía: «Abrir hoja quirúrgica» o «Ver caso»;
    - estética: «Ver en estética»;
  - resumen arriba: citas, cirugías, internados y sesiones de rehabilitación.
- **Para tu firma** (lo que solo el médico cierra):
  - notas en borrador (las suyas; el superadmin ve todas);
  - presupuestos de cirugía en borrador;
  - hojas quirúrgicas abiertas de días anteriores;
  - internados sin parte para el tutor hoy.
- **Internados:** jaula, día y tomas atrasadas o pendientes, con «Pasar ronda».
- **Agenda:** acepta `?cita=` y abre esa cita (lo usa «Ver cita» y «Abrir hoja quirúrgica»).
- **Si algo falla** al armar Mi día, el inicio cae al «Hoy» de siempre.

## Por qué

Segundo paso del lienzo «OVM · Experiencia del médico»: organizar el inicio por el momento del día del médico, no por módulo.

## Cómo probarlo (vista previa de Vercel)

1. Entra como dueño o médico en modo Consulta: «Mi día» muestra tus citas de hoy.
2. Pasa una cita a «Llegada» en la agenda: en Mi día el botón cambia a «Abrir consulta».
3. Deja una nota en borrador: aparece en «Para tu firma» con «Firmar».

## Base de datos y variables

- Sin migraciones ni variables nuevas.

## Verificación hecha

- `npx tsc --noEmit` y `npm run build` sin errores; `npm run lint` con 0 errores.
- `test:modos` 23/23 (5 nuevas: Para tu firma e Internados, nota en borrador del médico con su liga, el superadmin ve las de todos, agenda con `?cita=`). Las suites de clínica, estética, paquetes y cirugía pasan igual.
- Playwright a 1280 y 390 px con 4 citas de hoy (una ya llegó), un internado y una nota en borrador: sin errores ni desbordes.

## Riesgos y pendientes

- «Mi día» muestra las citas de toda la clínica, no solo las del médico. Las citas aún no tienen asignado médico en todos los casos; cuando sí, se puede filtrar.
- Siguiente fase: registro de cirugía al terminar.

## Documentación actualizada

- `CLAUDE.md` y `docs/MANUAL-EQUIPO.md`.
- Este archivo.

## Ajuste posterior

- «Mi día» conserva lo que el dueño veía en el «Hoy» clásico:
  - el resumen de estética del día con «Abrir tablero»;
  - las solicitudes de primera cita del sitio por atender;
  - el avance de la puesta a punto.
- Las suites `test:clinica` y `test:estetica` lo verifican.

