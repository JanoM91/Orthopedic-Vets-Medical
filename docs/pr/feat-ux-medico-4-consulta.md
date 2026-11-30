# UX del médico · fase 4: consulta con la nota al centro

## Qué cambia

**Expediente en 4 pestañas:**
- **Consulta de hoy:** solo para quien escribe el expediente. Es la pestaña con la que abre para el médico.
- **Historia:** reúne como subpestañas resumen, notas, peso, recetas, citas, paquetes y cirugía.
- **Cartilla** y **Documentos**.

Las ligas de antes (`?ver=notas`, `?ver=cirugia`…) siguen funcionando.

**Consulta de hoy** (`components/admin/clinica/ConsultaHoy.tsx`):
- **De un vistazo:** última consulta firmada, cartilla (en rojo si hay algo vencido), peso, paquete con saldo y caso activo (internado o rehabilitación).
- **Al centro:** lo que escribió el tutor o recepción en la cita y la nota S/O/A/P.
  - Se **guarda sola** como borrador unos segundos después de dejar de escribir.
  - Retoma el borrador de hoy.
  - El motivo viene puesto con el servicio de la cita.
  - **Dictar:** usa el dictado del navegador; el texto queda tal cual en el campo elegido, sin IA ni audio al servidor.
  - **Firmar nota.**
- **Al terminar:**
  - Receta;
  - Siguiente cita;
  - Ajustar ejercicios, si hay plan de rehabilitación;
  - Registrar en cartilla, si hay algo vencido;
  - **Terminar y pasar a cobro:** finaliza la cita con confirmación; el cargo, presupuesto o paquete sigue igual que en la agenda.

**Mi día y la agenda:** «Abrir consulta» y «Abrir nota» llevan a «Consulta de hoy».

**Puesta a punto:** nueva sección «Cirugía y rehabilitación»:
- quirófano encendido y usado por al menos un servicio;
- ejercicios de rehabilitación capturados.

`docs/ARRANQUE.md` suma ese paso.

**Al recargar datos, el expediente ya no se desmonta:** solo la primera carga muestra «Cargando…».

## Por qué

- Lienzo «OVM · Experiencia del médico», pantalla 3. El Dr. Joni captura él mismo en consulta, en la computadora.
- Jano (30-nov-2026): «Avancemos con A y C». A es esta pantalla. C es cerrar pendientes operativos: el quirófano está apagado en producción y todas las cirugías ocupan el Consultorio 1; hay 0 ejercicios.

## Cómo probarlo (vista previa de Vercel)

1. Pasa una cita de hoy a «Llegada» y, en «Mi día», toca «Abrir consulta».
2. Escribe en S y O: a los 2 s debe decir «Guardado». Recarga la página: la nota sigue ahí.
3. En Safari o Chrome toca el campo P → «Dictar», habla y «Detener».
4. «Firmar nota» → «Terminar y pasar a cobro»: la cita queda finalizada y el cargo en Finanzas.
5. «Historia» muestra las subpestañas de siempre.
6. Abre Puesta a punto → «Cirugía y rehabilitación».

## Base de datos y variables

Sin migraciones, variables ni dependencias nuevas. La API no cambió.

## Verificación hecha

- `npx tsc --noEmit` y `npm run build` sin errores; `npm run lint` con 0 errores.
- Pruebas sobre Postgres local vacío con `npm run start`:
  - `test:clinica` 214/214;
  - `test:estetica` 90/90;
  - `test:paquetes` 48/48;
  - `test:cirugia` 148/148;
  - `test:modos` 25/25 (2 nuevas: Puesta a punto y `?ver=hoy`).
- Playwright a 1440, 1100 y 390 px con una cita en «Llegada»:
  - guardado solo («Guardado»);
  - firma;
  - «Terminar y pasar a cobro» con su aviso;
  - Historia con subpestañas;
  - sin desbordes ni errores de JavaScript.

  Al revisar a 1100 px, las tarjetas de «De un vistazo» se estiraban; ya está corregido.

## Riesgos y pendientes

- **Dictado:** depende del navegador (Safari y Chrome sí, Firefox no) y pide permiso de micrófono.
- **Borradores:** el guardado solo crea un borrador en cuanto hay texto; si el médico no firma, queda en «Para tu firma».
- **Siguientes fases del lienzo:**
  - caso ortopédico en una vista;
  - domicilio en el celular;
  - resumen diario (estas dos esperan respuestas de Joni).

## Documentación actualizada

- `CLAUDE.md`, `docs/CLINICA.md`, `docs/MANUAL-EQUIPO.md` y `docs/ARRANQUE.md`.
- Este archivo.
