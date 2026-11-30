# Manual del equipo

> 27-oct-2026 · Para recepción, médicos, farmacia y administración. Cada quien ve solo lo que su rol permite; si falta un botón, es tu rol, no un error.

## Entrar

`/admin` con tu correo y contraseña. En el teléfono funciona igual (agrégalo a la pantalla de inicio). La sesión dura 7 días; si pierdes el teléfono, avisa para que cierren tus sesiones.

Arriba del menú está **Trabajo**: Hoy, Agenda, Estética, Pacientes, Mostrador, Farmacia y Finanzas (solo lo que tu rol usa). Los catálogos (Sistema, Clínica, Farmacia, Finanzas) quedan plegados debajo; ábrelos con un clic y se quedan como los dejes. En la computadora, con el menú cerrado queda una columna de iconos: pasa el cursor para verlo completo, o tócale al botón ☰ para dejarlo abierto.

**Hoy** (`/admin`) es el tablero del día: citas de hoy, en clínica, por confirmar, ventas de mostrador y cobros pendientes; la agenda de hoy con el siguiente paso de cada cita («Confirmar», «Llegó», «Atender», «Abrir nota»), acciones rápidas y pendientes (cobros, farmacia, pedidos de la tienda, planes detenidos y mascotas listas para recoger). Finalizar y «No asistió» se hacen en la agenda, donde piden confirmación. Con la estética encendida, Hoy trae su bloque: cuántas van por llegar, en proceso, listas y entregadas, y las del día con su etapa y el WhatsApp de las listas; las citas de estética de la agenda de hoy se avanzan «En el tablero». La estilista entra directo a su tablero.

**Puesta a punto** (dueños y superadmin; liga en Hoy): qué falta para operar con datos reales —horario, precios, contacto del sitio, aviso de privacidad, métodos de pago, catálogo…— con un botón a cada pantalla. «Solo lo pendiente» esconde lo que ya está.

## Recepción

**Agenda** (Trabajo → Agenda)
- Elige el día; cada columna es un espacio (consultorio, quirófano, estética). Cada cita se dibuja a su hora exacta; si dos se enciman, quedan lado a lado. La línea oscura marca la hora actual.
- **Toca una hora libre** y se abre «Nueva cita» con esa hora y ese espacio ya puestos: elige mascota y servicio y confirma. «Nueva cita» (arriba) abre el formulario vacío. «Confirmar» si ya quedó con el tutor.
- ¿La mascota no existe? En «Nueva cita», **«Mascota nueva»**: la das de alta y regresas a la agenda con la misma hora.
- Al tocar una cita ves su **línea de tiempo** (cuándo se pidió, confirmó, llegó, entró a atención) y, si está dentro, **cuánto lleva en la clínica**. El botón grande es el siguiente paso.
- Estados: por confirmar → confirmada → llegó → en atención → finalizada (o cancelada con motivo / no asistió). **Finalizar** y **No asistió** piden confirmación porque cierran la cita; al finalizar una cita con precio, se crea solo el cargo en Finanzas (el aviso te dice el importe). Ya finalizada, la cita ofrece **«Abrir nota»** (expediente, pestaña Notas) y **«Registrar cobro»** (el cargo en Finanzas).
- «Por confirmar» muestra lo que pidieron los tutores desde el portal (también llega un correo a la clínica). Confírmalas o muévelas.
- En una cita por confirmar o confirmada está **«Recordar por WhatsApp»**: abre WhatsApp con el mensaje listo; revísalo y envíalo.
- El tutor recibe correo al pedir, confirmar, cambiar o cancelar, y un **recordatorio la víspera a las 18:00** (si tiene correo y acepta avisos).

**Clientes y mascotas**
- Busca por nombre, teléfono o folio. Teléfono a 10 dígitos.
- En la ficha del cliente: **WhatsApp**, mascotas y **Acceso al portal**: **«Invitar por correo»** (crea la cuenta con el correo de la ficha y le llega al tutor una liga para elegir su contraseña, vence en 7 días) o **«Generar código»** (el tutor crea su cuenta y escribe el código). «Reenviar acceso» si perdió la liga; «Quitar acceso» para desligarla.
- **Cartilla**: en el expediente, pestaña Cartilla → registrar vacuna o desparasitación → **«Imprimir cartilla»** (también sirve para guardarla en PDF y mandarla).

**Estética** (si está encendida): al agendar un servicio de estética, el precio y el tiempo salen de la **talla** de la mascota (por su último peso, o la que fijes en «Editar datos»). Elige los **adicionales** (uñas, deslanado…) y ves el total antes de guardar. Ese total es el que se cobra al finalizar, aunque el precio cambie después. Si la mascota no tiene peso, la cita se agenda con «precio al recibirla»: **pésala al llegar**; sin peso o talla no se puede finalizar.

**Tablero de estética** (Clínica → Estética, o «Estética» en el menú): las citas de estética del día por etapa. Toca **Recibir** cuando llega, luego **A baño**, **A secado**, **A corte** y **Lista**: al tutor le llega un correo y tienes el botón de **WhatsApp**. Cuando la recogen, **Entregar** (se cobra lo pactado). En **Ficha** anota qué se hizo, cómo se portó, lo que observaste (pulgas, heridas, bultos…; le llega al médico) y una nota para el tutor, y sube fotos de antes y después (hasta 3 de cada una). Si necesitó bozal, queda como alerta en su expediente. Llena **«Próximo baño sugerido»**: con eso le llega al tutor el recordatorio «¿ya le toca su baño?».

## Médicos

- **Expediente** (Clínica → mascota): arriba, los botones de lo que haces con el paciente enfrente: **WhatsApp** al tutor, **Nueva cita** y **Editar datos**. Abajo, 4 pestañas:
  - **Consulta de hoy** (médicos): la nota al centro, «De un vistazo» a un lado y «Al terminar» al otro (ver abajo).
  - **Historia**: resumen, notas clínicas, peso, recetas, citas, paquetes y cirugía.
  - **Cartilla** y **Documentos**.

  La dirección guarda dónde estás: «Atrás» regresa a la pestaña anterior y puedes compartir la liga a una pestaña.
- **Notas SOAP**: el motivo se elige con un toque entre los frecuentes (primero los que ya usaste con esa mascota) o se escribe. Cada sección dice qué va ahí: **S** lo que cuenta el tutor, **O** lo que observas y mides, **A** tu análisis, **P** el plan. Escribe y **firma**. Firmada ya no cambia; para corregir, agrega una adenda.
- **Recetas** (pestaña Recetas → «Emitir receta»): elige el producto o escribe el principio activo, la dosis, la frecuencia, la duración, los surtidos y la vigencia. El peso vigente se pone solo; **la dosis la escribes tú** (el sistema nunca la sugiere). Grupo I exige el folio de receta cuantificada. «Firmar y emitir» exige tu cédula en tu usuario. Firmada ya no cambia.
- **Documentos**: sube estudios o publícalos al tutor.

## Farmacia

El manual completo del equipo de farmacia (día, semana, mes, reportes) está en `docs/MANUAL-FARMACIA.md`. Aquí, lo esencial.

**Mostrador** (Trabajo → Mostrador, o Farmacia → Mostrador; en Farmacia → Inicio es el botón principal «Vender»)
En computadora la pantalla va en dos columnas: el ticket a la izquierda y el cobro siempre visible a la derecha. En el celular, el ticket arriba y la barra «Cobrar» abajo.
1. Escanea el código (lector o cámara) o busca por nombre.
2. Opcional: chip «+ Mascota» → revisa especie, peso, edad y alergias (salen como chip rojo). Si algo choca, no deja vender; el encargado puede autorizar con motivo.
3. Grupo II y I: «Ligar receta» en el producto; ligada, aparece como chip arriba del ticket. Grupo I además «Recibí el original».
4. Cantidad con − y +; «descuento» abre el porcentaje de ese producto.
5. Pago: elige el método; en efectivo toca el billete con que pagan (se sugieren montos redondos) o «Exacto», y ves el cambio. «Pago mixto» agrega otro método.
6. **Cobrar $…**. Ticket para imprimir o mandar por correo.
- Un descuento o un medicamento con receta piden la **contraseña del encargado** en el momento.
- Si te quedas sin señal y vuelves a cobrar, no se cobra dos veces.

**Pedidos de la tienda** (Farmacia → Pedidos; el número junto a «Pedidos» son los que esperan)
1. **Nuevos**: «Empezar a preparar». Si dice «Por pagar», espera: el cliente eligió pagar en línea y aún no termina.
2. Junta los productos y toca **«Listo para recoger»**: al cliente le llega un correo.
3. Cuando llegue: **«Entregar»**. Si ya pagó en línea, solo entregas. Si paga al recoger, elige el método y cobra. Se registra como una venta normal (con receta y autorización del encargado si es Grupo II).
4. ¿No hay producto o el cliente desiste? «Cancelar pedido» con el motivo (le llega por correo). Si ya había pagado en línea, el reembolso se hace en la pasarela.
- Lo que está en un pedido queda **apartado**: el mostrador no lo puede vender. Si el cliente no paga ni recoge a tiempo, se libera solo.
- **A domicilio** (dice «A domicilio» en la lista): prepara, toca «Listo para salir» y luego **«Enviar con repartidor»**: eliges quién lo lleva y en ese momento se registra la venta. Si regresa sin entregarse, se vuelve a enviar sin vender otra vez. Para cancelarlo, primero anula la venta en Ventas.
- **Reembolsos**: si cancelas un pedido ya pagado en línea, el encargado toca «Reembolsar» en la ficha del pedido.

**Mis entregas** (repartidor; en el celular es la primera opción de la barra)
1. Ves cada pedido con dirección (toca para abrir el mapa), **Llamar** y **WhatsApp**.
2. Al entregar: **«Entregado»** → quién recibió, «Cobré $…» si paga al recibir, y si quieres una foto.
3. ¿No estaba nadie? **«No se pudo»** con el motivo: el pedido regresa a la farmacia.
4. Lo cobrado lo entregas en caja: ya quedó registrado en Finanzas.

**Recetas** (Farmacia → Recetas): bandeja «Por validar» (externas) y «Originales pendientes». El encargado valida o rechaza con motivo (el tutor recibe el motivo por correo).

**Compras** (Farmacia → Compras → Nueva): sube el XML de la factura; liga cada renglón a tu producto la primera vez (después se reconoce solo); captura **lote y caducidad** de cada renglón; «Recibir en inventario».

**Alertas** (Farmacia → Alertas): caducidades, faltantes, puntos de reorden sugeridos, productos sin rotación y recetas pendientes. Se recalculan a las 8:00 y llega un resumen por correo a quien tiene «Reportes». «Atendida» o «Descartar» (no se repite mientras no empeore).

**Reabasto** (Farmacia → Reabasto): lo que hay que pedir, por proveedor, ya en cajas completas. «Copiar pedido» o «WhatsApp» al proveedor.

**Aviso de recompra** (Farmacia → Configuración → Tienda en línea): en cada producto que dura un tiempo llena **«Duración por omisión (días)»** (cuántos días cubre una unidad: pipeta = 30, tableta mensual = 30, bolsa de alimento = los días que suele durar). Al vender ese producto a un cliente con ficha (o en la tienda), el sistema calcula cuándo se acaba y, unos días antes (5 por omisión), le escribe con «Volver a pedir». No usa la receta ni calcula dosis.

**Planes de compra** (Farmacia → Configuración → Tienda en línea → «Planes de compra»): el tutor con cuenta vinculada puede pedir que se le prepare un producto cada cierto tiempo (se calcula con la «Duración por omisión»). Hay dos formas: **pago en cada entrega** (se cobra solo con la tarjeta del tutor) o **anual** (paga por adelantado varias entregas con descuento). Cada entrega te llega a **Pedidos** ya pagada, con la pastilla del plan: prepárala y entrégala como cualquier pedido; si es anual, «Entregar» no cobra. En **Farmacia → Más → Planes de compra** ves los planes, lo que falta por entregar de los anuales y los que están **en pausa**: el sistema pausa un plan si a la mascota ya no le corresponde el producto (peso, edad, alergias) o si falta receta. Cuando se resuelva, toca **Reanudar**. Cancelar un plan anual ya pagado lo hace el encargado o el dueño; el reembolso se decide con la política de la farmacia.

**Reportes** (Farmacia → Más → Reportes; encargado y dueño): ventas, productos y margen, rotación, caducidades, valor del inventario, libro de control y planes anuales, con «Descargar CSV». Sin «Ver costos» no aparecen costos ni márgenes.

**Promociones**: el sistema propone descuento a lotes de venta libre por caducar; el encargado aprueba o rechaza.

**Conteo físico** y **Ajustes y mermas**: siempre con motivo; todo queda en el kardex.

**Cierre del día**: cuenta el efectivo de la caja y escríbelo; si no cuadra, explica la diferencia en la nota.

## Finanzas

- **Registrar**: entrada o gasto, importe, cuenta, categoría y área; foto del comprobante. También por **nota de voz**.
- **Pendientes**: cobros y pagos por hacer (los cargos de citas y compras a crédito llegan aquí solos).
- Nada se borra: se corrige o se anula con motivo.

## Dudas frecuentes

- *No veo un menú*: tu rol no lo incluye. Pide al dueño que lo revise en Sistema → Roles.
- *El tutor no recibió el correo*: revisa que su ficha tenga correo y «Avisos» por «correo» marcados.
- *El botón de WhatsApp no aparece*: el teléfono debe tener 10 dígitos.

## Solicitudes de primera cita (desde el sitio)

Una persona que nunca ha venido puede pedir su primera cita en el sitio sin crear cuenta. **No queda agendada sola**: tú la confirmas.

1. En «Hoy» aparece «solicitudes de primera cita por atender» (y llega un correo a la clínica). Toca el aviso o entra a Clínica → «Solicitudes de cita».
2. Abre la solicitud: ves su nombre, mascota, servicio, día y horario que prefiere.
3. Toca **«Escribir por WhatsApp»**: se abre el chat con el mensaje listo. Acuerden día y hora.
4. Da de alta al cliente y a su mascota en Pacientes y agenda la cita en la Agenda, como siempre.
5. Regresa a la solicitud y cambia el **Estado** a «Cita agendada» (o «Ya le escribimos» si aún no contesta, o «Descartada»). Guarda.

## Paquetes

Un paquete se cobra una vez y se va usando (por ejemplo, 10 sesiones de rehabilitación o 4 baños).

1. **Armarlos** (dueño o quien configura la agenda): Clínica → **Paquetes** → «Crear». Nombre, qué incluye, renglones (servicio y cuántos usos, o producto de la farmacia y cuántas piezas), precio (o precio por talla, para estética) y vigencia en días. Marca «Mostrar en el sitio y en la app» si los clientes lo pueden pedir.
2. **Venderlo**: abre el expediente de la mascota → pestaña **Paquetes** → «+ Vender paquete». Se registra una entrada por cobrar en Finanzas, como una cita.
3. **Usarlo**: al agendar una cita de un servicio del paquete, la cita se descuenta sola al **finalizarla** (no se cobra el servicio). Si el servicio se dio sin cita, usa «Registrar uso». Los productos se dan con «Entregar» (se descuentan del inventario).
4. **Si lo pidieron desde el sitio o la app**: llega como solicitud (Clínica → Solicitudes de cita). Escríbeles por WhatsApp; si ya tienen ficha, «Vender el paquete» te lleva directo a venderlo.
5. **Cancelarlo**: solo si todavía no tiene usos; se anula su entrada en Finanzas.

## Presupuesto de cirugía y consentimiento

1. **Armarlo** (médico): expediente de la mascota → **Cirugía** → «+ Nuevo presupuesto». Procedimiento, qué se va a hacer, riesgos de este caso, indicaciones, conceptos con precio y anticipo. Se guarda como borrador.
2. **Enviarlo**: «Enviar al tutor». Le llega un correo con la liga (si tiene correo) y tú puedes mandarla con «Mandar liga» por WhatsApp. El tutor firma desde su celular, sin cuenta.
3. **Si está en la clínica**: «Firmar aquí» y dale la tableta: lee, escribe su nombre y firma con el dedo.
4. **Ya aceptado**: «Agendar cirugía». Al finalizar esa cita se cobra el total del presupuesto en Finanzas.
5. «Imprimir» da el presupuesto con el consentimiento y la firma. El texto del consentimiento se edita en Clínica → «Cirugía: presupuestos y consentimiento» (revísalo con tu asesor).

## Registro de la cirugía (al terminar)

1. Al terminar la cirugía, en la agenda abre la cita → **«Hoja quirúrgica»** (o desde «Mi día»). Si es una urgencia sin cita: expediente → Cirugía → «+ Hoja de urgencia».
2. Lo que ya se sabe viene puesto (en verde): el procedimiento del presupuesto, tú como cirujano y la hora de inicio de la cita. Corrige lo que haga falta y escribe la hora en que terminó.
3. Implantes, complicaciones («Sin complicaciones» con un toque), hallazgos e indicaciones posoperatorias.
4. Fármacos (opcional): medicamento, la dosis tal como la indicaste, vía y hora → «Agregar». La plataforma no calcula dosis.
5. Si el monitor dio un reporte, «Subir foto»: queda en los documentos del expediente.
6. **«Guardar y cerrar la hoja»** y elige qué sigue: internar, armar la rehabilitación o se va a casa. Cerrada ya no se cambia; «Imprimir» da la hoja completa.
7. Tiempos detallados, signos, valoración preanestésica, peso y ayuno están en «Más detalles», por si los quieres registrar.

## Hospital (pacientes internados)

1. **Internar**: Pacientes → Hospital → «+ Internar» (o desde la hoja quirúrgica, botón «Internar»). Motivo y jaula.
2. **Indicaciones** (médico): tratamiento, dosis tal como la indicas, vía, frecuencia y las **horas** de cada toma (por ejemplo 08:00, 16:00, 00:00). Sin horas = según necesidad. Para cambiar una, suspéndela y agrega la nueva. La plataforma no calcula dosis ni horarios.
3. **Tomas**: en la ficha, cada toma del día con su hora. Toca «Aplicada» o «No se aplicó» (pide el motivo). En rojo las atrasadas más de 30 minutos.
4. **Observaciones**: temperatura, FC, FR, dolor, apetito, orina y heces cuando revises al paciente.
5. **Parte para el tutor** (médico): unas líneas de cómo sigue y, si quieres, una foto. Le llega por correo y con «Liga al tutor» se la mandas por WhatsApp. El tutor nunca ve medicamentos ni cargos.
6. **Cargos**: captura lo que se cobra (días, medicamentos, material). Al dar de alta, la suma queda pendiente de cobro en Finanzas.
7. **Dar de alta** (médico): escribe las indicaciones para casa (las ve el tutor) y un resumen interno.

## Rehabilitación

1. **Catálogo de ejercicios** (una vez): Clínica → «Ejercicios de rehabilitación» → crear. Nombre, cómo se hace (con palabras del tutor), una foto y, si quieres, la liga de un video.
2. **Plan**: Pacientes → Rehabilitación → «+ Nuevo plan» (o desde la hoja quirúrgica o el expediente). Motivo, objetivo, el servicio que se agenda en cada sesión, cuántas sesiones y cada cuánto.
3. **Ejercicios para casa**: en el plan, elige del catálogo, escribe repeticiones y cuántas veces al día. Avísale al tutor con «Avisar al tutor».
4. **Agendar**: «Agendar sesión» abre la agenda con la mascota y el servicio. Si tiene paquete, se descuenta; si no, se cobra al finalizar la cita.
5. **En cada sesión**: en la cita, «Sesión de rehabilitación». Captura dolor, cojera, ángulos, perímetro del muslo, qué se hizo, una nota para el tutor y, si hace falta, una nota interna. Las gráficas se arman solas.
6. **Seguimiento**: «Lo que marcó el tutor» muestra qué ejercicios hizo cada día.
7. **Terminar**: «Terminar plan» con un resumen para el tutor.

## Modos Consulta y Negocio (dueño y médicos)

- Arriba del menú (y en el inicio) está el botón **Consulta | Negocio**. Solo lo ve quien atiende pacientes y además ve el negocio.
- **Consulta**: Mi día, Agenda, Pacientes y Hospital y rehabilitación. Sin dinero ni farmacia en el inicio.
- **Negocio**: el resumen de la clínica y la farmacia (Hoy, 7 días o Este mes), Finanzas, Farmacia y Mostrador, con «Requiere una decisión».
- El aparato recuerda el modo que elegiste.
- Los catálogos (servicios, productos, usuarios, etc.) están en **Configuración**, al final del menú.
- Para un socio: en Sistema → Roles usa el rol **Socio** (si tu instalación ya tenía roles, créalo con: Finanzas «ver todos» y saldos/utilidad sin registrar; Farmacia «reportes» y «ver costos»; sin Clínica).

## Consulta de hoy (médicos)

1. Desde «Mi día» o la agenda toca **«Abrir consulta»**: el expediente abre en «Consulta de hoy».
2. Arriba ves lo que escribió el tutor o recepción al pedir la cita. A la izquierda, «De un vistazo»: última consulta, cartilla, peso, paquete y caso activo (internado o rehabilitación).
3. Escribe la nota: el motivo viene puesto con el servicio de la cita. **S** lo que cuenta el tutor, **O** lo que encuentras, **A** tu valoración, **P** el plan. **Se guarda sola** como borrador mientras escribes («Guardado» arriba a la derecha).
4. **Dictar**: toca el campo donde quieres escribir y luego «Dictar»; habla con naturalidad y toca «Detener». El texto queda tal cual en el campo para que lo corrijas. Funciona en Safari y Chrome (no en Firefox).
5. **Firmar nota** cuando esté lista. Firmada ya no cambia; para corregir, agrega una adenda en Historia → Notas.
6. «Al terminar»: Receta, Siguiente cita, Ajustar ejercicios (si hay rehabilitación), Registrar en cartilla (si hay algo vencido) y **«Terminar y pasar a cobro»**, que finaliza la cita y deja el cargo para recepción.

Si dejas la nota sin firmar, aparece en «Para tu firma» y al volver a «Consulta de hoy» la retomas.

## Mi día (modo Consulta)

- Tus citas de hoy por hora, cada una con **un** botón: «Abrir consulta» cuando ya llegó, «Registrar sesión» si es rehabilitación, «Abrir hoja quirúrgica» o «Ver caso» si es cirugía, «Ver cita» si aún no llega.
- **Para tu firma**: notas sin firmar, presupuestos en borrador, hojas quirúrgicas sin cerrar y partes del día que faltan a los tutores de internados.
- **Internados**: quién está, en qué jaula y si hay tomas atrasadas; «Pasar ronda» abre el hospital.

