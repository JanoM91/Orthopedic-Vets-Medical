# Clínica: pacientes, tutores, expediente y portal

> Octubre de 2026. Primera etapa de la plataforma integral sobre la app de Finanzas. Lo que hay, cómo se opera y qué falta. Funcionalidad primero; el diseño se afina al final.

## 1. Qué hace

| Pieza | Para quién | Dónde |
|---|---|---|
| **Pacientes** (clientes-tutores y mascotas): búsqueda, alta manual, ficha del cliente, expediente de la mascota (datos, alergias y alertas de manejo, cartilla, pesos, notas clínicas SOAP, documentos), código de vinculación al portal | Equipo, según su rol | `/admin/clinica` (y las colecciones del grupo «Clínica» en el panel de Payload) |
| **Importación** de clientes y mascotas desde CSV o Excel, con plantilla, mapeo de columnas, vista previa y detección de duplicados | Roles con «Importar» | `/admin/clinica/importar` |
| **Agenda y citas** (21-oct-2026): día por consultorio, citas con estados, solicitudes del portal por confirmar, reprogramar/cancelar, cargo automático en Finanzas al finalizar | Roles con «Agenda» | `/admin/clinica/agenda` y pestaña «Citas» del expediente; catálogos en Clínica → Recursos, Servicios y «Agenda: horario y reglas» |
| **Sitio público** (21-oct-2026; renovado el 14-nov-2026 con la UX del cliente: tarjeta «Hoy» con horario y cómo llegar, servicios destacados con icono, banda de la tienda y banda de la app): página principal, servicios, aviso de privacidad; contenido editable en el panel; botones «pedir cita» (portal) y WhatsApp | Visitantes | `/`, `/servicios`, `/aviso-de-privacidad`; contenido en Clínica → «Sitio público» |
| **Portal del tutor**: cuenta propia, vinculación con código, mis mascotas, cartilla, peso, documentos publicados, aportar antecedentes, **pedir, reprogramar y cancelar citas** | Dueños de mascotas | `/portal`, `/portal/citas` |

Es **marca blanca**: nombre, colores, logotipo y teléfono salen de variables de entorno (§6). Ningún dato de la clínica vive en el código.

## 2. Modelo de datos

```
cliente (tutor) ──< mascotas.tutores[] >── mascota ──< mas-pesos
                                                   ├──< mas-cartilla
tutores (cuenta del portal) ──cliente──┘           ├──< mas-notas (SOAP, firmables)
codigos-vinculacion ──cliente                      └──< mas-documentos (archivo en Blob privado)
importaciones (archivo cargado, mapeo, resumen)
```

- **Folios públicos** `CLI-00012`, `MAS-00034`: virtuales, salen del id, nunca cambian. Se buscan escribiendo el folio.
- Una mascota tiene **uno o más tutores** (uno «principal»); un tutor, varias mascotas.
- **Nada se borra**: clientes y mascotas se marcan inactivos o «fallecido»; las notas firmadas no se borran ni se editan.
- Fechas como texto `AAAA-MM-DD`; teléfonos a 10 dígitos (se normalizan al guardar).
- Las tablas nuevas nacen con **RLS activado** (migración `20261020_170838_clinica_pacientes`), igual que las de Finanzas.

## 3. Permisos (Sistema → Roles → «Clínica»)

| Casilla | Permite |
|---|---|
| Ver pacientes | Buscar y abrir clientes, mascotas, cartilla, pesos y documentos |
| Editar pacientes | Alta y corrección de clientes y mascotas; cartilla, pesos, documentos; códigos de vinculación; desvincular cuentas |
| Leer expediente | Ver las notas clínicas |
| Escribir expediente | Crear, editar (borradores), firmar notas; adendas |
| Importar | Cargar archivos |

Roles sugeridos (Finanzas → Configuración → «Crear los sugeridos»): **Dueño** y **Administración** todo; **Médico veterinario** todo menos importar; **Recepción** ve y edita pacientes sin leer el expediente (sí ve alergias y alertas de manejo). El superadministrador puede todo. Las reglas se aplican en el servidor (`collections/clinica/acceso.ts` y `lib/clinica/servicio.ts`), no solo en pantalla.

Quien no «entra al panel completo» ve la clínica sola, con encabezado y barra inferior (como Finanzas), y desde ahí pasa a Finanzas.

## 4. Reglas que conviene saber

- **Duplicados al dar de alta un cliente**: si el teléfono o el correo ya existen, se avisa y se pide confirmar («Crear de todos modos» para una pareja que comparte teléfono).
- **Nota clínica**: nace en borrador (editable y borrable). Al **firmarla** queda congelada con fecha y firmante; solo admite **adendas**, que tampoco se editan ni se borran. Lo revisa un hook en la base, aunque alguien use la API genérica.
- **El tutor nunca ve notas clínicas**. Ve: su ficha, sus mascotas, cartilla, pesos y los documentos **publicados**. Lo que el médico quiera compartir (indicaciones, receta, constancia) se sube como documento y se marca «publicado al tutor».
- **Vinculación**: recepción genera un código de 6 caracteres (72 h, un uso) desde la ficha del cliente; el tutor lo escribe en el portal. Sin código, una cuenta nueva no ve nada. Se puede desvincular desde la ficha.
- **Documentos aportados por el tutor** entran como «pendiente de revisión» y no se publican hasta que el equipo lo decida.
- **Sesiones**: Payload usa la misma cookie para el panel y el portal. En un mismo navegador, entrar al portal cierra la sesión del panel y viceversa (en la práctica son personas distintas).

## 4-bis. Agenda y citas

- **Catálogos**: `recursos` (consultorios, quirófano, estética), `servicios` (duración, recurso por defecto, precio opcional, área de Finanzas, si el tutor lo puede pedir en línea: «inmediata», «solo con valoración» o «no») y el global `agenda-configuracion` (horario por día, intervalo, reglas del portal: anticipación mínima, días adelante, horas para cancelar). Primera vez: en la agenda, botón «Crear recursos y servicios sugeridos» (4 recursos, 9 servicios sin precio) y luego se editan en el panel. Sin horario guardado se usa L–V 9–19 y S 9–14.
- **Estados**: por confirmar (`solicitada`) → confirmada → llegada → atención → finalizada; cancelada (con motivo) y no asistió cierran. Finalizar y «No asistió» piden confirmación en el panel (`Confirmar`, `components/admin/clinica/comun.tsx`); los colores de estado son una sola escala en `clinica.css` (`.cl-cita`, `.cl-st`). Las transiciones válidas las decide el servidor (`TRANSICIONES` en `collections/clinica/agenda.ts`). Todo cambio queda en el historial de la cita.
- **Pantalla de la agenda** (`components/admin/clinica/Agenda.tsx`, Versión A fase 3, nov-2026): las citas se colocan **por minuto** en una capa por espacio (`.cl-agenda__capa`), no por fila, así que ninguna se pierde al cambiar el intervalo; las que se enciman a la vista se reparten en columnas (`acomodar()`, alto mínimo 44 px) y ese espacio se ensancha. Todo va en la rejilla con fila y columna explícitas. Clic en una celda libre abre «Nueva cita» con hora y espacio (`?hora=&recurso=` también lo hace); «Mascota nueva» va a `mascotas/nueva?volver=agenda…` y regresa. Línea de «ahora» en la zona del negocio (`partesLocales`). El detalle muestra la línea de tiempo (`historial`), el tiempo en clínica (desde «llegada») y, ya finalizada, «Abrir nota» y «Registrar cobro»; el diálogo de Finalizar puede abrir la nota al terminar.
- **Choques**: al crear o reprogramar se toma un candado de Postgres por recurso dentro de la transacción y se vuelven a buscar traslapes; dos personas no obtienen el mismo hueco. La disponibilidad se calcula por servicio (duración) en su recurso o en otro que elija recepción.
- **Portal**: el tutor pide citas de sus mascotas en servicios reservables, dentro del horario, con la anticipación mínima; nacen «solicitadas» y recepción las confirma (aparecen en «Por confirmar»). Reprograma (vuelve a solicitada) o cancela solo con `cancelacionHoras` de anticipación; fuera de eso, llama. Las de «solo con valoración» también se solicitan y la clínica decide.
- **Cargo en Finanzas**: al pasar a «finalizada», si el servicio tiene precio se registra una **entrada por cobrar** (`FIN-…`) asignada al área del servicio, a nombre del tutor, con clave de reintento `cita-<id>` (no se duplica). Lo hace el sistema aunque quien finaliza no tenga permisos de Finanzas; el cobro se registra después en Finanzas → Pendientes. Sin precio, no se genera nada.
- **Recordatorios por WhatsApp/correo**: pendientes (requieren proveedor de mensajes).
- **Permisos**: «Agenda» (ver y gestionar citas) y «Configurar agenda» (catálogos y horario). Roles sugeridos: Recepción y Médico tienen Agenda; Dueño y Administración también configuran.

## 4-ter. Sitio público

- La raíz del dominio es el sitio (antes mandaba a Finanzas; `/finanzas` sigue siendo el atajo del equipo). Panel, portal y API quedan fuera del índice (`robots.txt`); hay `sitemap.xml`.
- Contenido en el global **Clínica → Sitio público**: casilla «Sitio publicado» (apagada, la raíz solo muestra nombre y accesos: así una instalación nueva no expone una página a medias), lema, quiénes somos, dirección y liga a Maps, teléfono, WhatsApp (botones con mensaje inicial y +52), correo, nota de urgencias, redes, equipo, preguntas frecuentes y aviso de privacidad.
- Los **servicios** salen del catálogo de la agenda (activos), agrupados por su **área de Finanzas**; los que no tienen área van en «Otros servicios» (conviene crear el área Estética y asignarla). El **horario** sale de «Agenda: horario y reglas». «Pedir cita» lleva a `/portal/citas/nueva` (pide entrar o crear cuenta).
- Edita quien tiene «Configurar agenda». Código: `app/(sitio)/*`, `components/sitio/Piezas.tsx`, `lib/sitio/contenido.ts`, `collections/clinica/sitio.ts`.

## 5. Importación de archivo

1. `/admin/clinica/importar` → «Descargar plantilla .xlsx» (hoja «Pacientes» con 3 filas de ejemplo y hoja «Instrucciones»). También sirve un CSV con «,» o «;».
2. **Una fila = una mascota con su tutor.** Varias vacunas de la misma mascota = varias filas con el mismo tutor y mascota, cambiando solo las columnas `cartilla_*`.
3. Al leer el archivo, el sistema **sugiere qué columna es qué** (reconoce encabezados en español: «Dueño», «Teléfono», «Mascota», «Vacuna», «Fecha vacuna»…) y se corrige a mano. Obligatorias: nombre del tutor y nombre de la mascota.
4. «Revisar qué pasaría»: cuántos tutores y mascotas son nuevos o ya existen, cartilla y pesos leídos, **errores** (no se importa hasta corregirlos) y **avisos** (se importa igual).
5. «Importar»: todo en una transacción; queda en el historial.

Interpretación: fechas `AAAA-MM-DD`, `DD/MM/AAAA`, `DD-MM-AA`, serie de Excel y edades («3 años» → fecha estimada); especie por palabra (perro/can/dog, gato/felino…); sexo M/H/Macho/Hembra; esterilizado sí/no; tipo de cartilla por el texto (vacuna, desparasitación interna/externa); teléfonos con +52 y espacios; «Nombre Apellido» en una sola columna se separa.

Duplicados: tutor existente por **teléfono o correo** (o por nombre completo exacto, con aviso); mascota existente por **nombre dentro de ese tutor**. A una mascota existente solo se le agregan registros de cartilla que no tenga (mismo producto y fecha) y pesos de fechas nuevas. Límite: 5 000 filas y 8 MB por archivo.

## 6. Marca blanca y variables

| Variable | Qué es | Si falta |
|---|---|---|
| `NEXT_PUBLIC_SITE_NAME` | Nombre de la clínica (panel, portal, correos) | «Nombre del Negocio» |
| `NEXT_PUBLIC_BRAND_PRIMARY` | Color primario oscuro `#rrggbb` (portal y panel) | Verde pino de la instalación actual |
| `NEXT_PUBLIC_BRAND_ACCENT` | Acento `#rrggbb` | Menta de la instalación actual |
| `NEXT_PUBLIC_BRAND_LOGO` | Logotipo para fondo oscuro (ruta en `public/` o URL) | `/logo-mark-white.png` |
| `NEXT_PUBLIC_BRAND_LOGO_LIGHT` | Logotipo para fondo claro: cabecera del portal y de la tienda (app del cliente, nov-2026) | `/logo-mark.png` |
| `NEXT_PUBLIC_BRAND_PHONE` | Teléfono de respaldo si «Sitio público → Contacto» está vacío | Nada |
| `CLINICA_BLOB_READ_WRITE_TOKEN` | Almacén **privado** de Vercel Blob para documentos del expediente | Usa `FINANZAS_BLOB_READ_WRITE_TOKEN`; sin ninguno, subir documentos responde 503 y lo demás funciona |
| `RESEND_API_KEY`, `LEADS_FROM_EMAIL` | «Olvidé mi contraseña» del portal (mismo adaptador que el panel) | No se envía el correo |

El panel toma sus colores de `app/(payload)/custom.css`; si se definen las dos variables de marca, el layout las sobreescribe sin tocar el archivo. Para otra clínica: nuevo proyecto en Vercel + Supabase, mismas variables con sus valores, su logotipo en `public/`, y en el primer arranque «Crear primer usuario» → roles y catálogos sugeridos.

## 7. Código

| Qué | Dónde |
|---|---|
| Colecciones | `collections/clinica/{acceso,pacientes,expediente,tutores,agenda}.ts` |
| Permisos | `lib/permisosBase.ts` (`clinica`), `lib/permisos.ts` (`esPersonal`, `esTutor`, `esColeccionClinica`) |
| Servicio y API | `lib/clinica/{servicio,importacion,agenda,tipos}.ts` → `app/api/clinica/[...ruta]/route.ts` (rutas documentadas arriba del archivo) |
| Panel | `components/admin/clinica/*` (`Agenda.tsx` para citas; vista `/admin/clinica` registrada en `payload.config.ts`), `app/(payload)/clinica.css` |
| Portal | `app/(portal)/portal/*` (`citas/` para pedir y gestionar), `components/portal/*` (`Citas.tsx`), `lib/portal/sesion.ts`, `app/(portal)/portal.css` |
| Migraciones | `migrations/20261020_170838_clinica_pacientes.ts`, `migrations/20261021_155111_agenda_citas.ts` |
| Pruebas | `npm run test:clinica` contra `npm run dev` o `npm run start` con una base **local** vacía (121 comprobaciones: permisos por rol, nota firmada, tutor solo ve lo suyo, importación con duplicados, agenda: choques, estados, reglas del portal y cargo en Finanzas) |

## 8. Pendiente (siguientes etapas)

- Verificación de correo al registrarse en el portal (hoy no se exige); el freno de registros (10/hora por dirección, en memoria) vive en el hook `beforeValidate` de `tutores`, nunca en la regla de acceso (las reglas se evalúan al calcular permisos de cualquier visitante).
- Sitio: fotos del equipo e instalaciones, testimonios, dominio propio.
- Foto de la mascota; impresión de cartilla en PDF.
- Recordatorios de citas por WhatsApp/correo; vista semanal de la agenda; citas recurrentes.
- Hospedaje, tienda, farmacia, laboratorio, mensajes (etapas del plan de desarrollo).
- Diseño final del panel y del portal (hoy reutilizan los estilos de Finanzas).

## Avisos, recordatorios, WhatsApp, cartilla imprimible y manuales (27-oct-2026)

> Reconstrucción del trabajo del 22-oct-2026, cuyo parche se perdió. Rama `feat/clinica-avisos`.

- **Correos de citas** (`lib/clinica/avisos.ts`, por el adaptador de Resend): al tutor cuando la cita se solicita, se confirma, se reprograma o se cancela (con motivo); a la clínica (Clínica → «Agenda: horario y reglas» → «Correos de la clínica para avisos») cuando el tutor pide, mueve o cancela desde el portal. El tutor recibe correo solo si su ficha tiene correo y acepta «Avisos» por «correo». Un aviso nunca hace fallar la operación de la cita. Sin `RESEND_API_KEY` no sale nada y nada falla.
- **Recordatorio de la víspera**: `GET /api/clinica/cron/recordatorios`, Vercel Cron a las 00:00 UTC = **18:00 de México** (`vercel.json`), con `Authorization: Bearer $CRON_SECRET` (`lib/cron.ts`, compartido con el cron de farmacia). Citas de mañana solicitadas o confirmadas; cada cita recibe uno solo (`citas.recordatorioEnviadoEn`, se marca antes de mandar); reprogramar lo reinicia. Interruptor «Mandar recordatorio…» en la configuración de la agenda. Con la clínica apagada no hace nada.
- **WhatsApp con mensaje prellenado** (`lib/whatsapp.ts`, `BotonWhatsApp`): en la ficha del cliente (si acepta WhatsApp), en la cita (solicitada o confirmada: «Recordar por WhatsApp») y en el expediente (tutor principal). Portal: tarjeta «¿Duda o urgencia?» con WhatsApp y llamada al teléfono de la clínica (`lib/sitio/contacto.ts`: «Sitio público → Contacto», con respaldo en `NEXT_PUBLIC_BRAND_PHONE`; lo usan también los correos de citas y la cartilla impresa). Teléfonos de 10 dígitos → +52. No se envía nada solo: abre WhatsApp con el texto para revisarlo.
- **Cartilla imprimible** (`lib/clinica/cartilla.ts`): `GET /api/clinica/mascotas/:id/cartilla` (equipo) y `GET /api/clinica/portal/mascotas/:id/cartilla` (tutor, solo sus mascotas). Página HTML con «Imprimir o guardar PDF»; datos, alergias, vacunas y desparasitaciones con próximas fechas (vencidas en rojo). No lleva alertas internas de manejo ni notas.
- **Manuales**: `docs/ARRANQUE.md` (dejar una clínica funcionando en un día, incluye variables de Vercel y crons), `docs/MANUAL-EQUIPO.md` y `docs/MANUAL-TUTOR.md` (para compartir con clientes).
- Migración `20261027_154211_clinica_avisos` (solo columnas nuevas). Pruebas: `npm run test:clinica` → 149 comprobaciones (recordatorios con `CRON_SECRET` de `.env` y cartilla con sus reglas de acceso).

## Invitar al portal desde la ficha (27-oct-2026)

- `POST /api/clinica/clientes/:id/invitar` `{ email? }` (permiso «Editar pacientes»): con el correo de la ficha (o el que se mande) crea la cuenta del portal ya ligada, o liga una cuenta existente sin ficha, o reenvía si ya está ligada a esta ficha. Un correo ligado a otro cliente responde 409.
- La contraseña es aleatoria y nadie la conoce: se genera un token de recuperación de Payload (`forgotPassword` sin correo) con vigencia extendida a **7 días** y se manda la invitación (`htmlDeInvitacion` en `lib/authEmails.ts`) con la liga `/portal/restablecer/<token>?bienvenida=1` («Crea tu contraseña»). La liga nunca sale en la respuesta.
- La UI está en la ficha del cliente → «Acceso al portal» (Invitar por correo, Generar código, Reenviar acceso, Quitar acceso). El código de vinculación sigue igual para quien no tiene correo.
- Pruebas: sección «Invitar al portal desde la ficha» de `npm run test:clinica` (lee el token de la base LOCAL).

## Portal renovado, fotos, calendario e iconos (nov-2026)

- **Inicio del portal** (desde la UX del cliente, fase 2, nov-2026: «Hoy primero»): la cita más cercana con «Cómo llegar» (liga de mapa de «Sitio público → Contacto») y «Ver o reprogramar», los pedidos de la tienda en curso, **Pendientes** (refuerzos vencidos o a 30 días con «Pedir refuerzo»; recetas listas para surtir), atajos (Pedir cita, Tienda o Servicios, WhatsApp) y las mascotas en una fila. «Tu ficha en la clínica» y «¿Duda o urgencia?» pasaron a Perfil. Antes: próxima cita, «Mis mascotas» con foto y las cuatro acciones: Servicios, Pedir cita, Mis citas y Mi cuenta. «Mascotas» de la barra abre `/portal/mascotas`; «Servicios» abre `/portal/servicios` (icono, duración, qué incluye, cómo prepararse y «Pedir cita» con el servicio ya elegido).
- **Pedir cita:** 1) mascota (chips con foto), 2) servicio (tarjetas con icono), 3) calendario del mes con cada día marcado como disponible, pocos lugares, lleno o cerrado, y las horas del día elegido por mañana y tarde (las ocupadas se ven tachadas). Resumen fijo abajo con el botón. Reprogramar usa el mismo calendario.
- **API:** `GET portal/citas/calendario?servicio&desde&hasta&ignorar` → `[{ dia, estado, libres, total }]` (máximo 62 días; mismas reglas que `disponibilidad`: anticipación, ventana de días, horario). `GET fotos/mascotas/:id`; `POST mascotas/:id/foto` y `mascotas/:id/foto/quitar` (equipo); `POST portal/mascotas/:id/foto` y `.../foto/quitar` (tutor).
- **Fotos:** colección `mas-fotos` (una por mascota) y `mascotas.fotoFecha`. El navegador recorta al centro y reduce a 720 px en JPEG antes de subir; el servidor acepta JPG, PNG o WEBP de hasta 600 KB. El tutor solo cambia las de sus mascotas; el equipo, con «editar pacientes». La foto se ve en el portal, el expediente, la ficha del tutor, la búsqueda y la agenda.
- **Iconos de servicio:** campo «Icono» en Clínica → Servicios. «Automático» lo elige por el nombre (consulta, vacuna, cirugía, ortopedia, rehabilitación, rayos X, laboratorio, dental, estética, baño…). Se ven en el portal y en el sitio público.
- Migración `20261112_055949_clinica_fotos_iconos` (tabla `mas_fotos` con RLS, columnas `mascotas.foto_fecha` y `servicios.icono`). Pruebas: `npm run test:clinica` → 175 comprobaciones.

## Cierre de la fase 6 del portal (12-nov-2026)

- **Ficha de la mascota en el portal:** pestaña «Citas» con las próximas (reprogramar y cancelar) y las anteriores de esa mascota. Cartilla con estado por producto: **Vencida**, **Próxima** (30 días o menos), **Al día**; las aplicaciones viejas de un producto que ya se volvió a aplicar se ven como «Anterior» y no cuentan como vencidas (`lib/clinica/estadoCartilla.ts`).
- **Pedir refuerzo:** en el resumen (refuerzos vencidos) y en la cartilla (vencidos y próximos). Abre «Pedir cita» con la mascota, el servicio cuyo icono es vacuna o desparasitación y la nota «Refuerzo: <producto>».
- **Sin callejones:** el sitio muestra «¿Primera vez? Escríbenos por WhatsApp» junto a «Pedir cita» (general y por servicio, con el servicio en el mensaje); en el portal, «¿Aún no eres cliente?» en Entrar y Crear cuenta, y «¿No tienes tu código?» en Vincular y en el inicio sin ficha. Usan el WhatsApp de «Sitio público → Contacto»; sin él no aparecen.
- Sin migraciones ni variables nuevas.

## Expediente (Versión A, fase 5, 12-nov-2026)

Solo pantalla (`components/admin/clinica/Mascota.tsx`, `clinica.css`); no cambia API, guardado ni firma.

- **Pestañas en la URL:** la pestaña sale de `?ver=` con `useSearchParams`; el clic hace `history.pushState` (Next lo sincroniza) y no pide nada al servidor. «Atrás» regresa a la pestaña anterior; «Abrir nota» de una cita (Agenda → detalle) en el mismo expediente cambia de pestaña sin recargar.
- **Acciones en la cabecera:** WhatsApp (tutor principal), Receta (pestaña Recetas, con «escribir expediente»), Nueva cita (`agenda?mascota=<id>&nueva=1`, con «agenda» y mascota activa), Editar datos y **+ Nueva nota** (abre el formulario en Notas).
- **«De un vistazo»** (Resumen): cartilla con `estadosCartilla()` (vencida en rojo con «Programar refuerzo», próxima a 30 días en ámbar), peso con cambio en ~30 días y línea mínima, última nota (fecha, estado, autor) y próxima cita (`GET mascotas/:id/citas`, solo con «agenda»). Aviso «Hoy: … en atención / ya llegó» si la mascota está en clínica.
- **Nota guiada:** chips de motivos frecuentes (`lib/clinica/motivosNota.ts`: títulos previos de esa mascota + lista general) y etiquetas S/O/A/P con una frase de ayuda cada una, en dos columnas desde 900 px.

## Home versión B «Todo en un lugar» (16-nov-2026)

Decisión de Jano (16-nov-2026) sobre el lienzo «OVM Centro Veterinario · Home: 3 versiones»: la página principal es la versión B, con la sección del médico de la versión C. La home es también el destino de las campañas.

- **Orden de la página** (`app/(sitio)/page.tsx`): cabecera oscura y hero (lema, descripción, WhatsApp como botón principal, «Agendar en línea», línea «Hoy abrimos…»), mosaico de fotos, banda de campaña, «¿Primera vez con nosotros?», «¿Qué necesita hoy tu mascota?», razones, médico, estética, tienda, app, testimonios, equipo, horario y contacto, preguntas y cierre.
- **Primera vez** (pedido de Jano): tres accesos para quien llega sin cuenta. «Reserva tu primera cita» abre WhatsApp con `mensajes.primeraVez` (sin número capturado, lleva a crear la cuenta); «Compra en la farmacia y tienda» lleva a `/tienda`, que ya vende a invitados (solo con la tienda encendida); «Ya soy cliente» lleva al portal. Desde la rama siguiente, «Reserva tu primera cita» lleva a `/reservar` (ver «Reserva de primera vez»).
- **Áreas**: una píldora por área del catálogo de servicios (las mismas de `/servicios`), con hasta 5 servicios, «Preguntar por WhatsApp» y la liga a precios.
- **Campos nuevos en «Sitio público»** (`collections/clinica/sitio.ts`): `fotos` (hasta 4), `campana` (activa, etiqueta, último día `AAAA-MM-DD`, título, texto, botón), `razones` (hasta 3), `doctor` (nombre, título con artículo, presentación, retrato, credenciales) y `testimonios` (hasta 6). `contenidoSitio()` los entrega ya limpios; la campaña vencida o sin título llega como `null`.
- **Fotos del sitio** (`sitio-fotos`): título (es el texto alternativo) e imagen como `data:image/…;base64,` de hasta 900 000 caracteres, reducida en el navegador (lado mayor 1400 px, tope 550 KB) por `components/admin/CampoFoto.tsx`. Crear, editar, borrar y leer por la API genérica: equipo con «Configurar agenda». Pública solo por `GET /api/sitio/fotos/:id` (caché de un año; la liga cambia con `?v=` al editar la foto).
- Migración `20261116_150807_sitio_home_b` (tablas nuevas con RLS).

## Reserva de primera vez: solicitud que recepción confirma (16-nov-2026)

Decisión de Jano (16-nov-2026): entre «solicitud que recepción confirma» y «cita directa en el calendario», se eligió la solicitud.

- **Qué ve el visitante**: `/reservar` (también `/reservar?servicio=<id>` desde `/servicios`). Elige servicio (o «No estoy seguro»), mascota y especie, día y horario preferidos, su nombre y su WhatsApp a 10 dígitos; correo y nota son opcionales. Acepta el aviso de privacidad. Al enviar ve su folio `SOL-…` y el aviso de que todavía no es una cita confirmada.
- **Qué hace recepción**: «Hoy» muestra «N solicitudes de primera cita por atender» y llega un correo a los correos de avisos de la agenda. En Clínica → «Solicitudes de cita» abre la solicitud, toca «Escribir por WhatsApp» (mensaje listo), acuerda día y hora, da de alta al cliente y su mascota y agenda la cita como siempre. Cambia el estado: Nueva → Ya le escribimos → Cita agendada (o Descartada) y puede dejar una nota del equipo.
- **Qué no hace**: no aparta horario, no crea citas ni fichas y no manda mensajes de WhatsApp sola.
- **Reglas** (`lib/sitio/solicitudes.ts`): solo con la Clínica encendida y el sitio publicado (si no, 404); 5 solicitudes por hora por conexión (429); campo trampa para robots; la misma persona enviando dos veces en 10 minutos recibe el mismo folio; día preferido de hoy en adelante; guarda la campaña vigente en «De dónde llegó».
- **Permisos**: leer y cambiar estado, equipo con «Agenda». Nadie crea ni borra por la API genérica.
- Migración `20261116_160019_solicitudes_cita` (tabla `solicitudes` con RLS).

## Paquetes con saldo de usos (21-nov-2026)

Decisiones de Jano (21-nov-2026): **saldo de usos** (se cobra una vez y se va usando), **solicitud que confirma recepción** desde el sitio y la app (nada se paga en línea por ahora) y contenido de **servicios de la clínica, de la estética y productos de la farmacia**. Inspirado en los «Paquetes» de Lius y la venta por paquetes de otros sistemas veterinarios revisados el 21-nov-2026.

- **Catálogo** (`paquetes`, folio `PAQ-`): Clínica → Paquetes en el panel de Payload, con «Configurar agenda». Nombre, qué incluye (lo ve el cliente), renglones (servicio × usos o presentación de la farmacia × piezas; sin repetir), precio, **precio por talla** opcional (estética), vigencia en días (vacío = no vence), «Activo» y «Mostrar en el sitio y en la app». Nunca productos de Grupo I o II (el catálogo para vender y el público los excluyen); sin la farmacia encendida, los paquetes con productos no se ofrecen. Las presentaciones se ven como «Producto · presentación» (campo `far-presentaciones.titulo`, lo mantienen sus hooks y la migración lo llena).
- **Venta** (`paq-vendidos`, folio `PQV-`): expediente de la mascota → pestaña **Paquetes** → «Vender paquete» (permiso «Agenda»). Copia el contenido (si después cambia el catálogo, lo vendido no cambia), fija `vence` = día de venta + vigencia − 1 y registra una **entrada por cobrar en Finanzas** con clave `paquete-<id>` (área y categoría del primer servicio del paquete). Con precios por talla usa la talla de la mascota (peso o fijada); sin talla, no se vende.
- **Saldo por renglón** = total − usos − citas por venir ligadas. Estado: activo, agotado, vencido (después de `vence`) o cancelado.
- **Usos** (`paq-usos`): (1) al **agendar** una cita, la agenda la liga sola al paquete vigente con saldo de ese servicio (`citas.paquete`; el equipo puede desmarcar «Descontarla de su paquete»); al **finalizarla** se descuenta y **no se cobra el servicio**, solo los adicionales de estética pactados. Si al finalizar el paquete ya no aplica, se cobra normal. Una cita descuenta una sola vez (`paq-usos.cita` único). (2) «Registrar uso» a mano para un servicio dado sin cita. (3) «Entregar» un producto: venta de mostrador en cero (`registrarVenta` con `preciosPactados` = 0, FEFO, kardex) con clave `paquete-<id>-r<renglón>-u<n>`; pide «Vender» de la farmacia.
- **Cancelar**: solo sin usos ni citas por venir; anula su entrada en Finanzas.
- **Pedirlo**: en el sitio, `/paquetes` (y una sección en la portada y «Paquetes» en la cabecera cuando hay alguno en línea) → «Lo quiero» → `/reservar?paquete=<id>` deja una **solicitud** (`solicitudes.paquete`). En la app, `/portal/paquetes` muestra lo que le queda a cada mascota y los paquetes en línea con «Lo quiero», que deja una solicitud con su ficha y la mascota (`solicitudes.cliente`, `mascotaFicha`); el inicio del portal lista en Pendientes lo que le queda con «Pedir cita». En el panel, la solicitud trae «Vender el paquete», que abre el expediente con el paquete elegido; al venderlo, la solicitud pasa a «Paquete vendido».
- **Código**: `lib/clinica/paquetes.ts` (todo se escribe ahí; candado por paquete vendido `pg_advisory_xact_lock(6 500 000 + id)`), `collections/clinica/paquetes.ts`, `components/admin/clinica/Paquetes.tsx`, `app/(portal)/portal/paquetes`, `app/(sitio)/paquetes`, `components/sitio/TarjetaPaquete.tsx`. API en `app/api/clinica/[...ruta]/route.ts` (sección PAQUETES).
- **Pruebas**: `npm run test:paquetes` (después de `test:clinica`, `test:estetica` y, para los productos, `test:farmacia`).
- Migración `20261121_205724_paquetes` (tablas `paquetes`, `paq_vendidos`, `paq_usos` con RLS; columnas `citas.paquete`, `solicitudes.paquete/cliente/mascota_ficha`, `far_presentaciones.titulo`; estado «vendida» en solicitudes).
- **Pendiente**: pago en línea del paquete (cuando Mercado Pago esté activo), deshacer un uso registrado por error, aviso al tutor cuando su paquete esté por vencer.

## Ruta ortopédica · fase 1: presupuesto de cirugía y consentimiento (21-nov-2026)

Decisiones de Jano (21-nov-2026): la ruta ortopédica va en 4 fases (presupuesto y consentimiento → cirugía y anestesia → hospitalización → rehabilitación); se empieza por el presupuesto; el tutor firma **con el dedo** en su celular o en una tableta de la clínica; la clínica opera y hospitaliza en sus instalaciones (falta encender el recurso «Quirófano» en el panel).

- **Expediente → pestaña Cirugía** (`components/admin/clinica/Cirugia.tsx`): la ven «Ver expediente» o «Agenda». El médico («Escribir expediente») arma el presupuesto: procedimiento, médico a cargo, qué se va a hacer (lo lee el tutor), riesgos particulares (entran al consentimiento), indicaciones previas, conceptos (del catálogo de servicios o libres; el importe y el total los calcula el servidor) y anticipo opcional. Se guarda en **borrador** y solo así se edita.
- **Enviar al tutor**: pasa a «enviado», vence en N días (Clínica → «Cirugía: presupuestos y consentimiento»), genera una liga con token de 48 hex `/presupuesto/<id>/<token>`, manda correo si el tutor acepta avisos y deja el botón de WhatsApp con la liga. «Regresar a borrador» (enviado o rechazado) invalida la liga; al volver a enviarlo sale otra.
- **El tutor** abre la liga sin cuenta (también sale en «Pendientes» de su app): ve el detalle, las indicaciones y el consentimiento ya llenado, escribe su nombre, firma con el dedo (`components/FirmaLienzo.tsx`, PNG) y marca que acepta; o lo rechaza con un motivo. La clínica recibe correo en ambos casos.
- **Firmar aquí** (tableta en la clínica): «Agenda» o «Escribir expediente»; queda quién lo recibió (`testigo`). Se puede firmar aun en borrador.
- **Consentimiento** (`cir-consentimientos`, folio `CON-`): guarda el texto exacto con el nombre de quien firmó, el resumen del presupuesto (JSON), la firma, vía (app o clínica), fecha y hora, IP, navegador y una **huella SHA-256** de todo. Inmutable (API genérica 403). Cambiar el texto base no cambia lo ya firmado.
- **Texto base** (global `cirugia-configuracion`): borrador genérico con `{{tutor}}`, `{{mascota}}`, `{{especie}}`, `{{procedimiento}}`, `{{riesgos}}`, `{{clinica}}`, `{{medico}}`, `{{total}}` y `{{fecha}}`. **Debe revisarlo la clínica con su asesor legal.**
- **Agendar cirugía**: con el presupuesto aceptado, el botón abre la agenda con la mascota y el presupuesto (`?presupuesto=`). La cita guarda `citas.presupuesto` (no se liga a paquetes); un presupuesto tiene una sola cirugía vigente; al **finalizar** se cobra en Finanzas el **total del presupuesto** (no el precio del servicio).
- **Imprimible**: presupuesto + consentimiento + firma + huella (`/api/clinica/presupuestos/:id/imprimir` y `?imprimir=1` en la liga del tutor).
- Código: `lib/clinica/cirugia.ts` (todo se escribe ahí; candado por presupuesto `6 600 000 + id`), `collections/clinica/cirugia.ts`, `app/(sitio)/presupuesto/[id]/[token]`, `app/api/presupuesto/[id]/[token]/route.ts`. Pruebas: `npm run test:cirugia`.
- Migración `20261121_235641_cirugia_presupuesto` (tablas con RLS y `citas.presupuesto`).
- **Siguientes fases**: cirugía y anestesia (hoja quirúrgica, signos vitales; nunca cálculo de dosis), hospitalización, rehabilitación. Pendiente: anticipo cobrado en línea, aviso de vencimiento.

## Ruta ortopédica · fase 2: hoja quirúrgica y de anestesia (22-nov-2026)

- **Dónde**: en la agenda, la cita de la cirugía (con presupuesto, o cualquier cita en «llegada» o «en atención») trae **«Hoja quirúrgica»**, que la abre o la retoma; en el expediente → Cirugía están las hojas de la mascota y **«+ Hoja de urgencia»** (sin cita). Pantalla `/admin/clinica/cirugia/<id>` (`components/admin/clinica/HojaQuirurgica.tsx`), pensada para una tableta en el quirófano.
- **Qué registra** (`cir-hojas`, folio `HQ-`; la abre y llena «Escribir expediente», la lee «Ver expediente»): equipo (cirujano, anestesia, ayudantes), ASA, urgencia, peso de hoy (sugiere el último registrado), ayuno, valoración preanestésica; **tiempos** con botón «Ahora» (entrada, inicio de anestesia, inicio y fin de cirugía, extubación, salida); **fármacos aplicados** (momento, medicamento, dosis **tal como la escribe el médico**, vía, hora, quién lo capturó); **monitoreo** (FC, FR, SpO₂, EtCO₂, temperatura, PAS/PAD/PAM, nota) con gráficas; procedimiento realizado, hallazgos, implantes, complicaciones, recuperación e indicaciones postoperatorias.
- **Avisos**: muestra alergias y alertas de manejo de la mascota, y si la cirugía no tiene consentimiento firmado.
- **Reglas** (`lib/clinica/hojaQuirurgica.ts`): fármacos y signos se agregan renglón por renglón con candado por hoja (`6 700 000 + id`); un renglón capturado por error se quita solo con la hoja abierta; los signos tienen rangos de **captura** (evitan teclazos, no interpretan nada) y se redondean a 2 decimales. **Nunca se calcula, sugiere ni valida una dosis.** Para **cerrar** se piden cirujano, lo realizado e inicio y fin de la cirugía; cerrada es inmutable. Una hoja por cita.
- **Imprimible**: `/api/clinica/hojas/<id>/imprimir` con tablas y gráficas.
- Migración `20261122_041118_cirugia_hoja` (tablas con RLS). Pruebas en `test:cirugia`.

## Ruta ortopédica · fase 3: hospitalización (22-nov-2026)

Decisiones de Jano (22-nov-2026): el cobro es **solo lo que capture el equipo** y el tutor recibe un **parte del día** (texto y foto opcional) en su app o con una liga sin cuenta.

- **Dónde**: Pacientes → **Hospital** (`/admin/clinica/hospital`, tablero de internados con tomas atrasadas, pendientes y «Sin parte hoy», y altas recientes). Se interna con «+ Internar», desde la hoja quirúrgica (botón «Internar», hereda hoja y presupuesto) o desde el expediente → Cirugía. Ficha `/admin/clinica/hospital/<id>` (`components/admin/clinica/Hospital.tsx`). «Hoy» muestra cuántos internados y tomas atrasadas hay.
- **Qué registra** (`hos-internamientos`, folio `HOS-`): motivo, jaula o espacio, médico, ingreso y alta; **indicaciones** del médico (tratamiento, dosis tal como la escribe, vía, frecuencia en texto y las **horas** HH:MM que él fija; vacío = según necesidad), que se suspenden pero no se editan; **aplicaciones** por toma (aplicada u omitida con motivo); **observaciones** (temperatura, FC, FR, dolor 0–10, apetito, orina, heces, notas); **cargos** que captura el equipo; **partes** para el tutor; alta con resumen interno e indicaciones para casa.
- **Tomas del día** (`tomasDelDia`): salen solo de las horas de cada indicación activa; estados pendiente, atrasada (más de 30 min), aplicada u omitida. Una toma programada se registra una sola vez. Se navega por día.
- **Permisos**: internar, indicar, suspender, publicar partes y dar de alta piden «Escribir expediente»; registrar tomas, observaciones y cargos, «Escribir expediente» o «Agenda»; leer, «Ver expediente» o «Agenda». Los cargos y el resumen de alta solo los lee el equipo.
- **Alta**: pide indicaciones para casa; la suma de los cargos entra a Finanzas como entrada pendiente (`hospitalizacion-<id>`, idempotente) y se avisa al tutor por correo.
- **Tutor**: cada parte le llega por correo (si tiene) y el equipo puede mandar la liga por WhatsApp. La liga `/hospital/<id>/<token>` vale mientras está internada y 30 días después del alta; en la app aparece en Pendientes («X está internada» / «ya puede irse a casa», hasta 3 días después del alta). Solo ve partes, fotos, indicaciones para casa y el teléfono de la clínica.
- **Nunca** se calcula ni sugiere dosis, horario ni frecuencia.
- Migración `20261123_001039_hospital` (6 tablas con RLS). Pruebas en `test:cirugia`.

## Ruta ortopédica · fase 4: rehabilitación (23-nov-2026)

Decisiones de Jano (23-nov-2026): el cobro es **por paquete o por sesión**; el tutor ve en su app el **plan, los ejercicios y su avance**; el equipo mide con **escalas comunes**; los ejercicios salen de un **catálogo de la clínica**.

- **Catálogo** (`reh-ejercicios`, Clínica → «Ejercicios de rehabilitación», lo edita «Escribir expediente»): nombre, cómo se hace (lo lee el tutor), foto (se reduce en el navegador) y liga de video `https://` opcional. «Disponible para asignar» lo retira sin tocar los planes que ya lo tienen.
- **Plan** (`reh-planes`, folio `REH-`; uno activo por mascota): Pacientes → **Rehabilitación** (`/admin/clinica/rehabilitacion`, tarjetas con sesiones y % de lo hecho en casa la última semana), expediente → Cirugía → «+ Plan de rehabilitación» o, desde una hoja quirúrgica cerrada, «Plan de rehabilitación». Motivo y objetivo (los ve el tutor), servicio de la sesión, sesiones previstas, frecuencia y **ejercicios para casa** (copia del catálogo con repeticiones, veces al día 1–6 y nota). Ficha `/admin/clinica/rehabilitacion/<id>`: datos, saldo del paquete de ese servicio, próximas citas, «Agendar sesión» (abre la agenda con la mascota y el servicio), registrar sesión, avance en gráficas, sesiones, ejercicios y lo que marcó el tutor en 14 días. «Terminar plan» pide un resumen para el tutor.
- **Sesión** (`reh-sesiones`): dolor 0–10, cojera 0–5, goniometría por articulación (hombro, codo, carpo, cadera, rodilla, tarso), lado y flexión o extensión, perímetro del muslo izquierdo y derecho, qué se hizo, nota para el tutor y nota interna. Son rangos de **captura**; la plataforma no interpreta los valores. Se liga a la cita de hoy (en la agenda, una cita en llegada, en atención o finalizada trae «Sesión de rehabilitación»); una sesión por cita; se quita solo el mismo día.
- **Cobro**: el de la agenda. Cada sesión es una cita con el servicio del plan; si la mascota tiene un paquete con saldo de ese servicio, la cita se liga y se descuenta al finalizar; si no, se cobra la cita. Una sesión sin cita no cobra.
- **Tutor**: `/portal/rehabilitacion/<id>` (también en Pendientes del inicio y en la ficha de la mascota): objetivo, sesiones, próxima cita o «Pedir mi siguiente sesión», ejercicios con foto, cómo se hace y video, contador «Lo hicimos» por ejercicio (hoy o ayer, hasta las veces indicadas), su semana, gráfica de dolor y cojera y la nota del equipo por sesión. Nunca ve la nota interna ni la goniometría.
- Migración `20261123_190050_rehabilitacion` (6 tablas con RLS). Pruebas en `test:cirugia`.

## UX del médico (29-nov-2026 en adelante)

Lienzo «OVM · Experiencia del médico». Decisiones de Jano: el Dr. Joni captura él mismo en consulta, nadie captura durante la cirugía (se registra al terminar), usa computadora en consulta y celular a domicilio, y quiere ver dinero y farmacia en el día a día y en resumen; Jano es socio de la farmacia.

- **Fase 1 · Modos Consulta y Negocio**: menú por modo, Configuración para los catálogos, resumen del negocio (clínica y farmacia) y rol Socio. Ver CLAUDE.md, «Modos».
- **Fase 2 · Mi día**: inicio del modo Consulta con las citas de hoy (una acción cada una), «Para tu firma» e internados.
- **Fase 3 · Registro de la cirugía al terminar**: la hoja abierta es un formulario único, prellenado, con foto del reporte del monitor y «¿qué sigue?» al cerrar.
- **Fase 4 · Consulta con la nota al centro**: expediente en 4 grupos (Consulta de hoy, Historia, Cartilla, Documentos); nota S/O/A/P que se guarda sola, dictado del navegador y «Al terminar» (receta, siguiente cita, ejercicios, cartilla, terminar y pasar a cobro). Puesta a punto suma «Cirugía y rehabilitación» (quirófano y ejercicios).
- Pendientes del lienzo: caso ortopédico en una vista, visitas a domicilio en el celular y resumen diario por correo o WhatsApp.

