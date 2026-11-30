# Arranque: dejar la clínica funcionando en un día

> 27-oct-2026 · Reconstruido después de perderse la versión del 22-oct. Sirve para Orthopedic Vet's Medical y para cualquier clínica nueva (marca blanca: una instalación por clínica).
>
> Quién lo hace: el superadministrador (la primera cuenta que se crea). Tiempo: medio día de configuración y medio día de carga de datos y prueba con el equipo.
>
> **Puesta a punto** (`/admin/puesta-a-punto`, también desde «Hoy»): esta misma lista revisada contra la base, con lo que falta y una liga a cada pantalla. Las variables del servidor solo se revisan por presencia.

## 0. Antes de empezar (Vercel)

En Vercel → proyecto → **Settings → Environment Variables** (Production). Las marcadas «Sensitive» no se vuelven a ver después de guardarlas.

| Variable | Para qué | ¿Obligatoria? |
|---|---|---|
| `DATABASE_URL` | Base de datos (Supabase, rol `payload_app`, pooler) | Sí |
| `PAYLOAD_SECRET` | Firma las sesiones. Una distinta por instalación | Sí |
| `NEXT_PUBLIC_SITE_URL` | Dirección pública, p. ej. `https://clinica.mx` | Sí |
| `NEXT_PUBLIC_SITE_NAME` | Nombre de la clínica (panel, portal, correos) | Sí |
| `NEXT_PUBLIC_LOCATION_CITY`, `NEXT_PUBLIC_LOCATION_TIMEZONE` | Ciudad y zona (`America/Mexico_City`) | Sí |
| `NEXT_PUBLIC_BRAND_PHONE` | Teléfono de respaldo (10 dígitos). Manda lo capturado en «Sitio público → Contacto»; esta variable solo se usa si ahí está vacío | Opcional |
| `NEXT_PUBLIC_BRAND_PRIMARY`, `_ACCENT`, `_LOGO` | Colores y logotipo del portal | Opcional |
| `NEXT_PUBLIC_APP_NAME` | Nombre completo al instalar en el celular, p. ej. `Centro Veterinario OVM` (si falta, el de la clínica) | Opcional |
| `NEXT_PUBLIC_APP_SHORT_NAME` | Nombre corto bajo el icono; se le agrega « - Portal» o « - Panel», p. ej. `OVM Vet` | Opcional |
| `FINANZAS_BLOB_READ_WRITE_TOKEN` | Comprobantes, documentos y fotos de recetas (almacén privado) | Sí |
| `CRON_SECRET` (Sensitive) | Tareas diarias: resumen de alertas de farmacia (08:00) y recordatorio de citas (18:00). Valor largo al azar: `openssl rand -hex 32` | Sí, si se quieren avisos |
| `RESEND_API_KEY` (Sensitive), `LEADS_FROM_EMAIL` | Correos (citas, recordatorios, tickets, alertas, contraseña olvidada). Sin ellas no sale ningún correo y nada falla | Recomendada |
| `ANTHROPIC_API_KEY` | Nota de voz en Finanzas | Opcional |
| `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET` (Sensitive) | Pago en línea con Mercado Pago (Checkout Pro). El token sale de Tus integraciones → la aplicación → Credenciales (primero las de **prueba**, `TEST-…`); el secreto, de Webhooks → Configurar notificaciones (URL `https://<dominio>/api/tienda/webhook/mercadopago`, evento «Pagos»). | Solo con tienda y pago en línea |
| `PAGOS_PRUEBA_SECRETO` (Sensitive) | Solo para probar la tienda con pago **simulado** (`openssl rand -hex 24`). Quitarla antes de abrir la tienda al público | Solo en pruebas |

Después de cambiar variables: **Deployments → … → Redeploy** de la última de producción. En **Settings → Cron Jobs** deben aparecer `/api/farmacia/cron/diario` (diario 14:00 UTC) y `/api/clinica/cron/recordatorios` (diario 00:00 UTC).

## 1. Primera cuenta y módulos

1. Abre `/admin` y crea la primera cuenta: nace **superadministradora**.
2. **Sistema → Instalación: módulos**: enciende los módulos que use la clínica (Clínica, Farmacia; Tienda llega después). Finanzas siempre está encendido.

## 2. Finanzas → Configuración (en este orden)

1. **Categorías y áreas → «Crear las sugeridas»**. Crea áreas (Consulta, Cirugía, Rehabilitación, Farmacia, Administración) y categorías; se editan después.
2. **Roles → «Crear los sugeridos»**: Dueño, Administración, Médico veterinario, Recepción y, si Farmacia está encendida, Encargado de farmacia, Vendedor de mostrador y Repartidor.
3. **Cuentas y cajas**: una por cada lugar donde vive el dinero (banco, caja de recepción, caja de farmacia), con su saldo a la fecha de corte.
4. **Fecha de corte**: desde cuándo cuenta Finanzas. Nada anterior se puede registrar.

## 3. Personas

**Sistema → Usuarios → Crear**: nombre, correo, contraseña temporal y **Rol de acceso**. A los médicos, su **cédula profesional** (la piden las recetas). Cada quien cambia su contraseña al entrar.

## 4. Clínica

1. **Clínica → Agenda → «Crear recursos y servicios sugeridos»** (consultorios, quirófano, servicios). Ajusta en el panel: duración y precio de cada servicio (con precio, al finalizar la cita se crea el cargo en Finanzas), área de Finanzas y si se pide en línea.
2. **Clínica → «Agenda: horario y reglas»** (menú lateral del panel):
   - Horario por día, intervalo, anticipación mínima, días adelante y horas para cancelar desde el portal.
   - **Correos de la clínica para avisos**: quién recibe el aviso cuando un tutor pide, cambia o cancela desde el portal.
   - **Recordatorio la víspera** (encendido por omisión): correo a las 18:00 al tutor con cita al día siguiente.
3. **Pacientes**: importa con la plantilla (Clínica → Importar) o da de alta cliente por cliente. El teléfono va a 10 dígitos (sirve para WhatsApp).
4. **Sitio público**: Clínica → «Sitio público» (menú lateral): textos, **contacto** (teléfono, WhatsApp y urgencias: los usan también el portal, los correos de citas y la cartilla impresa) y «Sitio publicado». Llena también **dirección** y **liga del mapa** (Google Maps → Compartir → Copiar vínculo): alimentan la tarjeta «Hoy» del sitio y el botón «Cómo llegar» del sitio y del inicio del portal. El **lema** es el título grande del sitio; la **descripción**, la línea debajo. Para la página principal completa (home versión B): sube las fotos en Clínica → **«Fotos del sitio»** y elígelas en «Fotos de la portada» (hasta 4) y en «Médico responsable → Retrato»; llena **«Médico responsable»** (nombre, presentación y credenciales: formación, cédula, especialidad, experiencia), **«Por qué elegirnos»** (hasta 3) y **«Testimonios»** (solo reales y con permiso). **«Campaña vigente»** es la banda destacada a la que llegan los anuncios: enciéndela con título, texto y, si quieres, el último día (se quita sola al día siguiente). Lo que no captures no aparece.
5. **Cirugía y rehabilitación**: en Clínica → Recursos deja encendido el **«Quirófano»** y ponlo como espacio de los servicios de cirugía (Clínica → Servicios → «Recurso por defecto»), para que una cirugía no bloquee el consultorio. Revisa el texto base del consentimiento con el asesor legal de la clínica (Clínica → «Cirugía: presupuestos y consentimiento»). Captura los **ejercicios de rehabilitación** (Clínica → «Ejercicios de rehabilitación»: nombre, cómo se hace, foto y video opcionales): la plataforma no trae ejemplos.
6. **Estética (opcional)**: Sistema → Instalación: módulos → «Estética». Luego Clínica → «Estética: marca y tallas» (nombre que ve el tutor y kilos de cada talla), en cada servicio de estética marca «Servicio de estética» y captura **precio y duración por talla**, y da de alta los **adicionales** (uñas, deslanado…) con su precio y si se piden en línea. En Roles toca **«Preparar roles»** desde Clínica → Estética para crear «Estilista». El recordatorio «¿ya le toca su baño?» viene encendido; en la misma configuración se fijan las semanas por omisión o se apaga. Detalle en `docs/ESTETICA.md`.

## 5. Farmacia (si está encendida)

1. **Farmacia → Inicio → «Crear almacén Farmacia»** y **«Crear los roles sugeridos»**.
2. **Farmacia → Configuración**:
   - Área y categorías de Finanzas (ventas y compras).
   - **Métodos de pago**: cada uno con su cuenta de Finanzas (el efectivo es la caja del cierre del día; la transferencia queda «por confirmar»).
   - Días de aviso de caducidad, escalones de promociones, correos extra del resumen diario.
3. **Proveedores** (con días de entrega) en Configuración.
4. **Catálogo**: Farmacia → Importar catálogo → descarga la plantilla, llénala y súbela. Los 50 productos de ejemplo de la plantilla son inventados: bórralos de la hoja antes de cargar.
5. **Inventario inicial**: con la primera compra (XML de la factura) o con ajustes positivos por lote y caducidad.
6. **Tienda en línea (opcional)**: Instalación → módulos → encender «Tienda». En Farmacia → Configuración: horas de apartado, «pagar al recoger» y correos que reciben los pedidos. Para pago en línea, un método de pago con clave `en_linea` y su cuenta de Finanzas. En cada producto que se venda en línea, marcar «Publicado en la tienda» (el Grupo I nunca aparece). Con la pasarela «Pago de prueba» solo se ensaya; para cobrar de verdad, «Mercado Pago» con sus dos variables.
7. **A domicilio (opcional)**: en Configuración → Tienda en línea, «Entrega a domicilio», horario y una zona por colonia o área con sus códigos postales, envío, mínimo y «gratis desde». Agrega un método de pago `contra_entrega` (tipo «otro», «por confirmar», cuenta = caja del repartidor). Da de alta al repartidor en Usuarios con el rol «Repartidor».
8. **Recompra y planes (opcional)**: en cada producto que dura un tiempo, llena «Duración por omisión (días)» (pipeta = 30). El aviso «¿Ya toca?» viene encendido. Los **planes de compra** se encienden en Configuración → Tienda en línea (descuento anual, entregas, días antes, categoría de anticipos); necesitan pago en línea y conviene acordar antes con el dueño la política de cancelación del plan anual.
9. **Reportes**: Farmacia → Más → Reportes (encargado y dueño). Revisa que «Valor del inventario» coincida con lo que esperas después de cargar el inventario inicial. Manual del equipo de farmacia: `docs/MANUAL-FARMACIA.md`.

## 6. Prueba con el equipo (30 minutos)

1. Recepción agenda una cita para mañana; confirma que el tutor de prueba recibe el correo (si hay llave de Resend).
2. El médico abre el expediente, escribe una nota, la firma y emite una receta.
3. Farmacia vende un producto escaneando el código, con pago mixto, e imprime el ticket.
4. Finanzas muestra la entrada de la venta y el cargo de la cita.
5. Farmacia → Alertas → «Recalcular ahora».
6. Antes de operar en serio: borra o anula lo que fue de prueba.

## 7. Portal del tutor

En la ficha del cliente → **Acceso al portal** → **«Invitar por correo»** (con el correo capturado en la ficha): al tutor le llega una liga para crear su contraseña y entra directo a ver a sus mascotas. Sin correo, **«Generar código»** y entrégaselo (WhatsApp o impreso) junto con `docs/MANUAL-TUTOR.md`: el tutor crea su cuenta en `/portal` y escribe el código.

El **equipo** (recepción, médicos, farmacia) no usa el portal: se da de alta en **Sistema → Usuarios → Crear** con su **Rol de acceso** y entra por `/admin`.

## Si algo no funciona

| Síntoma | Revisa |
|---|---|
| No llegan correos | `RESEND_API_KEY` y `LEADS_FROM_EMAIL`; el dominio verificado en Resend; el tutor acepta avisos por correo en su ficha |
| No llega el recordatorio ni el resumen | `CRON_SECRET` en Vercel y los Cron Jobs registrados; los recordatorios encendidos en la agenda |
| El mostrador no cobra | Cada método de pago con cuenta de Finanzas (Farmacia → Configuración) |
| No aparece el botón de WhatsApp | El teléfono debe tener 10 dígitos; el de la clínica sale de «Sitio público → Contacto» (o, si está vacío, de `NEXT_PUBLIC_BRAND_PHONE`) |
| Un médico no puede firmar recetas | Su cédula profesional en Sistema → Usuarios |
