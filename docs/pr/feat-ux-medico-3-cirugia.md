# UX del médico · fase 3: registro de la cirugía al terminar

> Sale de `feat/ux-medico-2-mi-dia`: mergea primero las fases 1 y 2.

## Qué cambia

- **Una hoja quirúrgica abierta ya no se llena en vivo.** Ahora es un **registro de la cirugía al terminar**, en una sola tarjeta:
  - procedimiento realizado, cirujano, anestesia, ASA, hora de inicio y fin, implantes, complicaciones (con «Sin complicaciones» en un toque), hallazgos e indicaciones posoperatorias;
  - lo que ya se sabe viene puesto y resaltado en verde: el procedimiento del presupuesto, el usuario como cirujano y la hora de la cita como inicio.
- **«Guardar y cerrar la hoja»** guarda todo, cierra y pregunta **«¿qué sigue?»**: internar, armar la rehabilitación o se va a casa.
- **Fármacos aplicados:** opcional, igual que antes (la dosis tal como la indica el médico).
- **Foto del reporte del monitor:** se sube como documento del expediente («Estudio o resultado»; no lo ve el tutor).
- **«Más detalles» (plegado):** tiempos detallados, signos, valoración preanestésica, peso y ayuno, por si se quieren registrar.
- **Hoja cerrada:** se ve igual que antes.
- **Sin cambios de fondo:** el servicio y la API no cambiaron. Siguen los mismos requisitos para cerrar y la hoja cerrada sigue siendo inmutable.

## Por qué

Jano (29-nov-2026): durante la cirugía nadie captura; el Dr. Joni registra al terminar. La hoja de la fase 2 estaba pensada para capturar en vivo en una tableta.

## Cómo probarlo (vista previa de Vercel)

1. Pasa una cita a «Llegada» y abre «Hoja quirúrgica».
2. Revisa que vengan puestos el procedimiento, el cirujano y la hora de inicio. Escribe la hora en que terminó y toca «Sin complicaciones».
3. «Guardar y cerrar la hoja» → elige «Internar» o «Armar plan de rehabilitación».

## Base de datos y variables

- Sin migraciones ni variables nuevas.
- La foto del monitor usa el almacén privado de documentos (`CLINICA_BLOB_READ_WRITE_TOKEN`, o el de Finanzas como respaldo, igual que los demás documentos).

## Verificación hecha

- `npx tsc --noEmit` y `npm run build` sin errores; `npm run lint` con 0 errores.
- Suites sin cambios en el servicio: `test:cirugia` 148/148 (incluye abrir, guardar, cerrar e inmutabilidad de la hoja) y el resto igual.
- Playwright a 1280 y 390 px:
  - en dos hojas abiertas, prellenado correcto;
  - en 1280 px, flujo completo: escribir la hora de fin → «Sin complicaciones» → «Guardar y cerrar la hoja» → aparece «¿qué sigue?»;
  - sin errores ni desbordes.

## Riesgos y pendientes

- El inicio se prellena con la hora de la cita; si la cirugía empezó más tarde, hay que corregirlo.
- Siguientes pasos del lienzo: consulta con la nota al centro y expediente en 4 pestañas, caso ortopédico en una vista, domicilio en el celular y resumen diario.

## Documentación actualizada

- `CLAUDE.md`, `docs/CLINICA.md` y `docs/MANUAL-EQUIPO.md`.
- Este archivo.
