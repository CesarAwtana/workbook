# PRD: Workbook digital de «La empresa que todavía no existe»

*Versión 1.0 · 29 de noviembre de 2026 · Producto de César H. Carpio · URL: cesarhcarpio.com/workbook*

---

## 1. Introducción

El libro *La empresa que todavía no existe* cierra cada capítulo con un ejercicio práctico, e imprime un código QR y un enlace a cesarhcarpio.com/workbook en cada ejercicio, en el plan de 30 días y en las 8 plantillas del anexo (24 enlaces en total).

El workbook es la aplicación web a la que llevan esos enlaces. Permite que un líder, solo o con su equipo, haga los ejercicios del libro, guarde sus decisiones y vea su progreso: desde la primera iniciativa de IA hasta un experimento con evidencia y una decisión de dirección. Incluye un asistente de IA que ayuda a llenar cada actividad sin decidir por el usuario.

**Problema que resuelve:** los ejercicios en papel se pierden, no se comparten con el equipo y no muestran el avance. La metodología del libro (preparar, experimentar, aprender) solo produce valor cuando las decisiones se registran y se revisan en el tiempo.

**Mensaje del producto:** «Tu primer experimento con evidencia en 30 días».

El workbook se lanza junto con el libro, en español e inglés.

---

## 2. Objetivos

- Que las 24 rutas impresas en el libro funcionen desde el primer día y nunca devuelvan un error.
- Que un lector pueda escanear un QR y empezar el ejercicio correspondiente en menos de 60 segundos.
- Que un usuario pueda completar el plan de 30 días (actividades 05, 06, 07 y 09) y llegar a una decisión registrada.
- Que el usuario pueda trabajar solo o invitar a su equipo.
- Que un consultor pueda acompañar a varias empresas desde una sola cuenta.
- Que el asistente de IA mejore la calidad de los registros (por ejemplo, umbrales medibles) sin tomar decisiones por el usuario.
- Que todo esté disponible en español e inglés desde el lanzamiento.
- Convertir usuarios gratuitos en suscriptores de USD 9,99.

---

## 3. Usuarios y roles

| Rol | Quién es | Qué puede hacer |
|---|---|---|
| **Visitante** | Lector que escanea un QR sin cuenta | Ver la explicación de un ejercicio, empezar a llenarlo (borrador local) y descargar la plantilla en PDF. Para guardar, crea una cuenta. |
| **Propietario** | Quien crea el espacio de trabajo de una empresa | Todo lo del miembro, más invitar y quitar miembros, invitar consultores, administrar la suscripción y borrar el espacio. |
| **Miembro** | Persona invitada al equipo | Crear, editar y comentar registros del espacio. |
| **Consultor** | Facilitador externo (por ejemplo, un consultor de Awtana o César como coach) | Entrar a varios espacios de empresa en los que fue invitado, cambiar entre ellos, ver y comentar registros, y crear registros si el propietario lo permite. |

Un usuario puede pertenecer a varios espacios (por ejemplo, su empresa y la de un cliente).

---

## 4. Contenido del workbook

### 4.1 Actividades

El usuario puede entrar a cualquier actividad en cualquier orden, desde el QR o desde el menú. El workbook sugiere conexiones entre actividades, pero nunca obliga a seguir el orden del libro.

| # | Actividad | Cap. | Registro | Vinculada a | Ruta |
|---|---|---|---|---|---|
| 01 | Clasifica tus iniciativas de IA | 1 | Iniciativa (lista) | — | /ej/01 |
| 02 | Identifica qué está cambiando | 2 | Mapa de impacto | Iniciativa | /ej/02 |
| 03 | Diagnostica una iniciativa | 3 | Diagnóstico | Iniciativa | /ej/03 |
| 04 | Define el destino en una página | 4 | Decisión ejecutiva | Iniciativa | /ej/04 |
| 05 | Dibuja el proceso real | 5 | Mapa del proceso real | Iniciativa | /ej/05 |
| 06 | Prioriza tu cartera | 6 | Cartera + oportunidad seleccionada | Iniciativa / proceso | /ej/06 |
| 07 | Diseña tu primer experimento | 7 | Experimento | Oportunidad | /ej/07 |
| 08 | Revisa si tu solución está completa | 8 | Revisión de solución | Experimento | /ej/08 |
| 09 | Evalúa la evidencia | 9 | Resultado | Experimento | /ej/09 |
| 10 | Escribe la autorización | 10 | Autorización | Experimento | /ej/10 |
| 11 | Dibuja la transición de un rol | 11 | Transición de rol | Experimento / autorización | /ej/11 |
| 12 | Registra un aprendizaje | 12 | Aprendizaje | Experimento | /ej/12 |
| 13 | Plan de transición de 90 días | 13 | Plan de transición | Transición de rol | /ej/13 |
| 14 | Revisión de dirección | 14 | Revisión (30 días / mensual / trimestral) | Espacio o solución | /ej/14 |
| P30 | Plan de 30 días | 14 | Plan guiado | Agrupa 05, 06, 07, 09 | /plan-30-dias |
| 15 | Tu próxima reinvención | 15 | Hipótesis de reinvención | Espacio | /ej/15 |

Los campos y la decisión de cada actividad son los definidos en `claude/actividades_workbook_para_revision.md` (sección 2) y en `claude/mapa_ejercicios_workbook.md`. Esos documentos son la fuente de verdad para el contenido de cada formulario.

### 4.2 Plantillas descargables

Plantillas A–H (actividades 04, 05, 06, 07, 09, 10, 11 y 14) en `/anexo/NN`. Se ofrecen en PDF para quien prefiera trabajar en papel, pero la experiencia principal es llenarlas en línea.

### 4.3 Modelo de datos (resumen)

```
Usuario ─┬─ Membresía (rol) ── Espacio de empresa
         │                       ├─ Iniciativa (01)
         │                       │   ├─ Mapa de impacto (02)
         │                       │   ├─ Diagnóstico (03)
         │                       │   ├─ Decisión ejecutiva (04)
         │                       │   ├─ Proceso real (05)
         │                       │   └─ Oportunidad (06)
         │                       │       └─ Experimento (07)
         │                       │           ├─ Revisión de solución (08)
         │                       │           ├─ Resultado (09)
         │                       │           ├─ Autorización (10)
         │                       │           ├─ Transición de rol (11) ── Plan de transición (13)
         │                       │           └─ Aprendizaje (12)
         │                       ├─ Plan de 30 días (P30)
         │                       ├─ Revisión (14)
         │                       └─ Hipótesis de reinvención (15)
         └─ Consultor: varias membresías
```

Todo registro tiene: espacio, autor, fecha de creación y de última edición, estado (borrador / completo), decisión al terminar, idioma en que se creó, comentarios.

---

## 5. Modelo de acceso y precio

| Etapa | Acceso |
|---|---|
| **Primeros 30 días desde el registro** | Todo abierto, incluidas las funciones de pago. |
| **Gratis, después de 30 días** | Crear y editar registros de todas las actividades, invitar al equipo, descargar plantillas en PDF y usar el asistente de IA con un límite mensual. |
| **Suscripción: USD 9,99 al mes por espacio de empresa** | Histórico de versiones de cada registro, panel de progreso y métricas, embudo de experimentos, revisiones comparadas en el tiempo, exportación completa, asistente de IA sin límite práctico. |

**Datos cuando alguien deja de pagar:** los datos exclusivos de la suscripción (histórico de versiones, métricas acumuladas) se conservan 30 días. Si en ese plazo no se reactiva, se borran de forma definitiva. Los registros actuales siguen disponibles en el plan gratuito.

**Datos cuando se borra un espacio o una cuenta:** se conservan 30 días (para poder recuperarlos) y luego se borran de forma definitiva.

En ambos casos, el usuario recibe avisos y puede exportar todo antes del borrado.

---

## 6. Historias de usuario

### Fundamentos

#### US-001: Rutas impresas permanentes
**Descripción:** Como lector del libro, quiero que el enlace impreso funcione siempre, para no encontrarme con un error.

**Criterios de aceptación:**
- [ ] Las 24 rutas responden con código 200 o con una redirección 301 a su destino: `/workbook/ej/01` a `/ej/15`, `/workbook/plan-30-dias` y `/workbook/anexo/04`, `/05`, `/06`, `/07`, `/09`, `/10`, `/11`, `/14`.
- [ ] Las rutas funcionan con y sin barra final, y en mayúsculas o minúsculas.
- [ ] Existe una prueba automática que verifica las 24 rutas en cada despliegue y bloquea el despliegue si alguna falla.
- [ ] Una ruta inexistente bajo `/workbook/` lleva a la página de inicio del workbook, no a un error genérico.
- [ ] Typecheck/lint pasa.

#### US-002: Idioma español e inglés
**Descripción:** Como usuario, quiero usar el workbook en español o en inglés.

**Criterios de aceptación:**
- [ ] Toda la interfaz, las actividades, los textos de ayuda, los correos y los PDF existen en ambos idiomas.
- [ ] Las rutas en inglés usan el prefijo `/en/` (ej.: `/workbook/en/ej/07`); las rutas impresas en el libro en español abren en español.
- [ ] El idioma se puede cambiar en cualquier pantalla sin perder lo escrito.
- [ ] La preferencia de idioma se guarda en el perfil.
- [ ] Ningún texto de la interfaz está escrito directamente en el código: todo sale de archivos de traducción.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-003: Registro e inicio de sesión
**Descripción:** Como lector, quiero crear una cuenta rápido para guardar lo que hago.

**Criterios de aceptación:**
- [ ] Registro con correo y contraseña, o con «Continuar con Google».
- [ ] El registro pide solo nombre, correo, contraseña, idioma y aceptación de términos y política de privacidad (casilla sin marcar por defecto).
- [ ] El usuario entra de inmediato sin confirmar su correo, para no cortar el flujo desde el QR (en la versión 1 no se exige confirmación).
- [ ] Para unirse a un espacio, la persona debe abrir el enlace de la invitación (que solo llega a ese correo) con una cuenta cuyo correo coincida con el invitado; la verificación se hace en el servidor.
- [ ] Existe «Olvidé mi contraseña» con enlace de restablecimiento por correo.
- [ ] Contraseña mínima de 8 caracteres; se bloquean temporalmente los intentos repetidos fallidos.
- [ ] Al registrarse, se crea un espacio de empresa con el nombre que el usuario indique (o «Mi empresa» por defecto).
- [ ] Empieza el periodo de 30 días con todo abierto y se muestra cuántos días quedan.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-004: Entrar desde un QR sin cuenta
**Descripción:** Como lector que escanea un QR, quiero ver el ejercicio de inmediato para empezar sin barreras.

**Criterios de aceptación:**
- [ ] La ruta del ejercicio muestra sin iniciar sesión: título, capítulo, explicación breve, campos y decisión al terminar.
- [ ] El visitante puede empezar a escribir; lo escrito se guarda como borrador en su navegador.
- [ ] Al intentar guardar, se le pide crear cuenta o iniciar sesión, y el borrador se conserva y se guarda en su espacio al terminar el registro.
- [ ] La página carga en menos de 2 segundos en un celular con conexión 4G.
- [ ] La página funciona en pantallas desde 360 px de ancho.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

### Actividades

#### US-005: Motor de formularios de actividades
**Descripción:** Como desarrollador, necesito definir cada actividad como configuración, para agregar o ajustar campos sin reescribir pantallas.

**Criterios de aceptación:**
- [ ] Cada actividad se define en un archivo de configuración con: id, capítulo, título, introducción, campos (tipo, etiqueta, ayuda, obligatorio u opcional), decisión final (opciones) y vínculos permitidos, en ambos idiomas.
- [ ] Tipos de campo soportados: texto corto, texto largo, opción única, opción múltiple, calificación A/M/B, fecha, persona del equipo, número con unidad, tabla de filas repetibles y vínculo a otro registro.
- [ ] Las 16 actividades (01–15 y P30) están configuradas con los campos de `claude/actividades_workbook_para_revision.md`.
- [ ] Typecheck/lint pasa.

#### US-006: Llenar y guardar una actividad
**Descripción:** Como usuario, quiero llenar una actividad y que se guarde sola, para no perder mi trabajo.

**Criterios de aceptación:**
- [ ] El formulario guarda automáticamente cada pocos segundos y muestra «Guardado» con la hora.
- [ ] El registro puede quedar como borrador aunque falten campos obligatorios.
- [ ] Para marcarlo como completo, todos los campos obligatorios y la decisión final deben estar llenos; si falta algo, se indica qué falta.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-007: Decisión final obligatoria
**Descripción:** Como usuario, quiero que cada actividad termine con una decisión, porque es lo que pide el libro.

**Criterios de aceptación:**
- [ ] Cada actividad muestra al final la sección «Al terminar decides» con las opciones de esa actividad.
- [ ] La decisión registra quién la tomó y cuándo.
- [ ] El panel del espacio muestra qué registros tienen decisión y cuáles no.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-008: Vincular registros entre sí
**Descripción:** Como usuario, quiero conectar un experimento con su oportunidad y su iniciativa, para ver el recorrido completo.

**Criterios de aceptación:**
- [ ] Al crear un registro vinculado (por ejemplo, un Experimento), el usuario puede elegir el registro padre (por ejemplo, una Oportunidad) o dejarlo sin vínculo.
- [ ] Cada registro muestra sus registros relacionados (padres e hijos) con enlace.
- [ ] Desde un registro se puede crear directamente el siguiente paso sugerido (por ejemplo, desde una Oportunidad seleccionada: «Diseñar experimento»), con el vínculo ya puesto.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-009: Umbral del experimento bloqueado
**Descripción:** Como líder, quiero que el umbral de éxito no se pueda cambiar después de empezar, para que el experimento pueda fallar con honestidad.

**Criterios de aceptación:**
- [ ] En la actividad 07, al marcar el experimento como «Iniciado», los campos línea base y umbral mínimo de éxito quedan bloqueados.
- [ ] Para cambiarlos hay que escribir un motivo; el valor anterior, el nuevo, el motivo, la persona y la fecha quedan registrados y visibles.
- [ ] La actividad 09 muestra el umbral original junto al resultado.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-010: Plan de 30 días guiado
**Descripción:** Como usuario, quiero un recorrido de cuatro semanas que me lleve a mi primer experimento con evidencia.

**Criterios de aceptación:**
- [ ] El plan muestra 4 semanas: elegir (05 y 06), diseñar y arrancar (07), probar y medir (09) y decidir.
- [ ] Cada semana enlaza a la actividad correspondiente y muestra si está pendiente, en curso o completa.
- [ ] Muestra la fecha de inicio y el día del plan en que está el usuario.
- [ ] Al final pide la decisión: escalar, ajustar o descartar.
- [ ] Envía un recordatorio por correo al comienzo de cada semana (se puede desactivar).
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-011: Revisiones de dirección (actividad 14)
**Descripción:** Como CEO, quiero hacer revisiones a 30 días, mensuales y trimestrales sobre mi cartera.

**Criterios de aceptación:**
- [ ] Al crear una revisión, el usuario elige el tipo: a 30 días (por solución), mensual (cartera) o trimestral (estrategia).
- [ ] La revisión mensual carga automáticamente la lista de iniciativas y experimentos del espacio con su estado actual.
- [ ] Cada decisión de la revisión queda con responsable y fecha de próxima revisión.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-012: Plantillas en PDF
**Descripción:** Como usuario, quiero descargar una plantilla en PDF para trabajarla en papel o imprimir lo que llené.

**Criterios de aceptación:**
- [ ] `/anexo/NN` ofrece la plantilla en blanco en PDF, en el idioma elegido.
- [ ] Cada registro de las actividades 04, 05, 06, 07, 09, 10, 11 y 14 se puede exportar a PDF con lo que el usuario llenó.
- [ ] El PDF incluye el título de la actividad, el capítulo del libro y la URL del workbook.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

### Equipo y consultor

#### US-013: Invitar al equipo
**Descripción:** Como propietario, quiero invitar a mi equipo para trabajar juntos.

**Criterios de aceptación:**
- [ ] El propietario invita por correo y elige el rol: miembro o consultor.
- [ ] La invitación vence a los 7 días y se puede reenviar o cancelar.
- [ ] El propietario puede cambiar el rol o quitar a una persona; al quitarla, pierde acceso de inmediato y sus registros quedan en el espacio.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-014: Comentarios en registros
**Descripción:** Como miembro, quiero comentar un registro, para conversar sobre una decisión sin salir del workbook.

**Criterios de aceptación:**
- [ ] Cada registro tiene un hilo de comentarios con autor y fecha.
- [ ] Se puede mencionar a una persona del espacio con @ y esa persona recibe un correo.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-015: Vista de consultor con varias empresas
**Descripción:** Como consultor, quiero ver todas las empresas que acompaño y cambiar entre ellas.

**Criterios de aceptación:**
- [ ] El consultor ve una lista de los espacios donde fue invitado, con el estado de cada uno: experimentos en curso, decisiones pendientes y fecha de la última actividad.
- [ ] Puede cambiar de espacio desde un selector visible en todas las pantallas.
- [ ] Por defecto puede ver y comentar; puede crear y editar registros solo si el propietario lo habilitó.
- [ ] El consultor no ve la facturación ni puede invitar a otras personas ni borrar el espacio.
- [ ] Un consultor no puede ver datos de un espacio al que no fue invitado; existe una prueba automática que lo verifica.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

### Asistente de IA

#### US-016: Asistente dentro de cada actividad
**Descripción:** Como usuario, quiero ayuda de IA mientras lleno una actividad, para hacerlo mejor y más rápido.

**Criterios de aceptación:**
- [ ] Cada actividad tiene un panel de asistente que conoce la actividad, sus campos, la explicación del capítulo y los registros vinculados.
- [ ] El asistente responde en el idioma de la interfaz.
- [ ] Las sugerencias se muestran como propuestas; nada se escribe en un campo sin que el usuario pulse «Usar sugerencia».
- [ ] El asistente nunca marca una decisión final ni cambia el estado de un registro.
- [ ] Cada respuesta del asistente se identifica visualmente como generada por IA.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-017: Revisiones automáticas de calidad
**Descripción:** Como usuario, quiero que el asistente detecte los errores típicos que advierte el libro.

**Criterios de aceptación:**
- [ ] Al pedir «Revisar», el asistente señala al menos estos casos cuando aparecen:
  - el problema menciona una herramienta en lugar de un problema del negocio (actividades 03 y 04);
  - el indicador o el umbral no es medible o no tiene línea base (04, 07 y 09);
  - el umbral se definió después de ver resultados (07);
  - mejora operativa, costos y consecuencias se mezclan en una sola cifra (09);
  - capacidad liberada se presenta como ahorro (09);
  - una acción con permisos de escritura no tiene supervisión humana definida (10).
- [ ] Cada observación indica el campo afectado y una frase de por qué, con referencia al capítulo.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-018: Aviso de datos sensibles al asistente
**Descripción:** Como usuario, quiero saber qué información se envía a la IA, para proteger datos de mi empresa.

**Criterios de aceptación:**
- [ ] La primera vez que se usa el asistente, se muestra un aviso con qué datos se envían, para qué y que no se usan para entrenar modelos.
- [ ] El propietario puede desactivar el asistente para todo el espacio.
- [ ] El panel recuerda no pegar datos personales de clientes, contraseñas ni datos financieros.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-019: Límite de uso del asistente
**Descripción:** Como dueño del producto, quiero limitar el uso gratuito de IA para controlar costos.

**Criterios de aceptación:**
- [ ] El plan gratuito tiene un límite mensual de consultas al asistente por espacio (valor configurable; inicial sugerido: 30).
- [ ] El usuario ve cuántas consultas le quedan.
- [ ] Al llegar al límite se ofrece la suscripción; el resto del workbook sigue funcionando.
- [ ] El plan de pago tiene un límite alto de protección contra abuso (configurable).
- [ ] Typecheck/lint pasa.

### Progreso y suscripción

#### US-020: Panel del espacio
**Descripción:** Como usuario, quiero ver de un vistazo en qué voy.

**Criterios de aceptación:**
- [ ] El panel muestra las 16 actividades con su estado (sin empezar / borrador / completa) y cuántos registros hay de cada una.
- [ ] Muestra las decisiones pendientes y las próximas fechas de revisión.
- [ ] Muestra el avance del plan de 30 días si está activo.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-021: Métricas de progreso (pago)
**Descripción:** Como suscriptor, quiero medir cómo avanza mi empresa en el tiempo.

**Criterios de aceptación:**
- [ ] Embudo: iniciativas → experimentos diseñados → experimentos con decisión → soluciones en producción.
- [ ] Velocidad: días desde la idea hasta la primera evidencia, y desde la evidencia hasta la decisión.
- [ ] Porcentaje de experimentos con umbral definido antes de empezar.
- [ ] Brecha entre lo implementado y lo adoptado (actividad 01) en cada revisión.
- [ ] Aprendizajes compartidos, adaptados e institucionalizados (actividad 12).
- [ ] Ciclos de reinvención completos (actividad 15 → nuevas iniciativas).
- [ ] Usuarios gratuitos después de los 30 días ven el panel bloqueado con una vista previa.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-022: Histórico de versiones (pago)
**Descripción:** Como suscriptor, quiero ver cómo cambió un registro, para entender cómo evolucionaron nuestras decisiones.

**Criterios de aceptación:**
- [ ] Cada guardado relevante crea una versión con fecha y autor.
- [ ] El usuario puede ver una versión anterior y compararla con la actual.
- [ ] Puede restaurar una versión anterior (la restauración crea una versión nueva).
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-023: Suscripción de USD 9,99
**Descripción:** Como propietario, quiero suscribirme para mantener el histórico y las métricas.

**Criterios de aceptación:**
- [ ] Pago mensual de USD 9,99 por espacio mediante un proveedor de pagos externo; el workbook nunca guarda números de tarjeta.
- [ ] El propietario puede suscribirse, ver sus facturas y cancelar desde la configuración, sin contactar a soporte.
- [ ] Al cancelar, el acceso de pago sigue hasta el final del periodo pagado.
- [ ] Se envían correos al empezar, al renovar, al fallar un pago y al cancelar.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-024: Fin del periodo de 30 días
**Descripción:** Como usuario, quiero saber antes de que termine mi periodo abierto qué cambia.

**Criterios de aceptación:**
- [ ] Se envían avisos por correo y en la aplicación 7 días y 1 día antes de terminar.
- [ ] Al terminar, el espacio pasa al plan gratuito sin perder registros.
- [ ] Las funciones de pago muestran qué incluyen y cómo suscribirse.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-025: Conservación y borrado de datos
**Descripción:** Como usuario, quiero saber qué pasa con mis datos si dejo de pagar o borro mi cuenta.

**Criterios de aceptación:**
- [ ] Si la suscripción termina (o el periodo de 30 días termina sin suscripción), el histórico de versiones y las métricas acumuladas se conservan 30 días y luego se borran de forma definitiva.
- [ ] Si se borra un espacio o una cuenta, todos sus datos se conservan 30 días (recuperables) y luego se borran de forma definitiva, incluidas las copias de respaldo dentro del plazo que fije la política de privacidad.
- [ ] Se envían avisos al inicio del plazo y 7 días y 1 día antes del borrado, con un botón para exportar.
- [ ] Un proceso automático diario ejecuta los borrados y deja un registro interno de qué se borró y cuándo (sin guardar el contenido).
- [ ] Typecheck/lint pasa.

#### US-026: Exportar todo
**Descripción:** Como propietario, quiero descargar todos los datos de mi espacio.

**Criterios de aceptación:**
- [ ] El propietario puede exportar todo el espacio en un archivo ZIP con los registros en PDF y en un formato de datos (CSV o JSON).
- [ ] La exportación está disponible en todos los planes, incluso durante el plazo de 30 días antes del borrado.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

### Cumplimiento

#### US-027: Privacidad y términos
**Descripción:** Como usuario, quiero entender cómo se usan mis datos antes de registrarme.

**Criterios de aceptación:**
- [ ] Hay una política de privacidad y unos términos de uso en español e inglés, enlazados en el registro y en el pie de cada página.
- [ ] La política explica: qué datos se guardan, el uso del asistente de IA y su proveedor, los plazos de 30 días, la exportación y el borrado, y cómo pedir acceso, corrección o borrado.
- [ ] El sitio solo usa cookies esenciales hasta que el usuario acepte otras; el aviso ofrece rechazar con la misma facilidad que aceptar.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

#### US-028: Accesibilidad básica
**Descripción:** Como usuario, quiero poder usar el workbook con teclado, lector de pantalla o desde el celular.

**Criterios de aceptación:**
- [ ] Todos los formularios se pueden completar solo con teclado.
- [ ] Todos los campos tienen etiqueta visible y asociada.
- [ ] El contraste de texto cumple WCAG 2.1 AA.
- [ ] Typecheck/lint pasa.
- [ ] Verificar en el navegador con la skill dev-browser.

---

## 7. Requerimientos funcionales

**Rutas e idioma**
- FR-1: El sistema debe atender las 24 rutas impresas bajo `cesarhcarpio.com/workbook/` y no devolver nunca un error en ellas.
- FR-2: Si la aplicación se aloja en otro dominio o cambia su estructura, `cesarhcarpio.com/workbook/...` debe redirigir con 301 al destino equivalente.
- FR-3: El sistema debe ofrecer todo el contenido en español (por defecto) e inglés (prefijo `/en/`).

**Cuentas y espacios**
- FR-4: El sistema debe permitir registrarse e iniciar sesión con correo y contraseña o con Google, ofrecer restablecimiento de contraseña y, para unirse a un espacio por invitación, exigir el enlace de la invitación y que el correo de la cuenta coincida con el invitado. (Más adelante se puede agregar un código de 6 dígitos por correo como opción sin contraseña; no se usan enlaces mágicos, porque los filtros de correo corporativo los consumen y en el celular abren otro navegador y pierden el borrador.)
- FR-5: El sistema debe crear un espacio de empresa al registrarse y permitir pertenecer a varios espacios.
- FR-6: El sistema debe soportar los roles propietario, miembro y consultor, con los permisos de la sección 3.
- FR-7: El sistema debe aislar los datos de cada espacio: un usuario solo ve espacios donde tiene membresía.

**Actividades**
- FR-8: El sistema debe permitir abrir cualquier actividad en cualquier orden.
- FR-9: El sistema debe permitir a un visitante sin cuenta ver un ejercicio, llenar un borrador local y descargar la plantilla en blanco.
- FR-10: El sistema debe guardar automáticamente los registros y permitir estados borrador y completo.
- FR-11: El sistema debe exigir los campos obligatorios y la decisión final para marcar un registro como completo.
- FR-12: El sistema debe permitir vincular registros según la tabla de la sección 4.1 y sugerir el siguiente paso.
- FR-13: El sistema debe bloquear la línea base y el umbral de un experimento iniciado y registrar cualquier cambio con motivo.
- FR-14: El sistema debe ofrecer el plan de 30 días con 4 semanas, estado por semana y recordatorios por correo.
- FR-15: El sistema debe generar PDF en blanco de las plantillas A–H y PDF de los registros llenos.

**Colaboración**
- FR-16: El sistema debe permitir invitar por correo con un rol, reenviar, cancelar y quitar personas.
- FR-17: El sistema debe permitir comentarios con menciones y notificación por correo.
- FR-18: El sistema debe ofrecer al consultor una lista de sus espacios y un selector para cambiar entre ellos.

**Asistente de IA**
- FR-19: El sistema debe ofrecer un asistente por actividad que use como contexto la actividad, la explicación del capítulo y los registros vinculados del mismo espacio.
- FR-20: El asistente solo puede proponer texto; el usuario decide si lo usa. El asistente no puede marcar decisiones ni cambiar estados.
- FR-21: El asistente debe detectar al menos los seis errores de la historia US-017.
- FR-22: El sistema debe enviar al proveedor de IA solo los datos necesarios para la consulta, con un proveedor que no use los datos para entrenar modelos.
- FR-23: El propietario debe poder desactivar el asistente para su espacio.
- FR-24: El sistema debe aplicar un límite mensual configurable de consultas en el plan gratuito.

**Acceso, pago y datos**
- FR-25: El sistema debe dar acceso completo durante 30 días desde el registro de cada espacio.
- FR-26: El sistema debe ofrecer una suscripción de USD 9,99 al mes por espacio con un proveedor de pagos externo.
- FR-27: El sistema debe conservar 30 días los datos exclusivos de pago cuando termina la suscripción, y luego borrarlos.
- FR-28: El sistema debe conservar 30 días los datos de un espacio o cuenta borrados, y luego borrarlos de forma definitiva.
- FR-29: El sistema debe avisar por correo antes de cada borrado y ofrecer exportación.
- FR-30: El sistema debe permitir exportar todo el espacio en cualquier plan.

---

## 8. Fuera de alcance (versión 1)

- No hay aplicación móvil nativa; es una web adaptada al celular.
- No hay integraciones con CRM, Slack, Teams u otras herramientas.
- No hay edición simultánea en tiempo real de un mismo registro (si dos personas editan, se avisa del conflicto).
- El asistente de IA no ejecuta acciones fuera del workbook ni se conecta a sistemas de la empresa.
- No hay un tablero de administración para que el consultor facture a sus clientes.
- No hay marketplace de consultores ni directorio público.
- No hay planes anuales, cupones ni precios por país (se evaluarán después).
- No se venden ni se entregan los libros desde el workbook.
- No hay más idiomas que español e inglés.

---

## 9. Diseño

- Prioridad al celular: la mayoría de los usuarios llegará escaneando un QR del libro impreso.
- Identidad visual alineada con la portada del libro y la marca de César H. Carpio.
- Cada actividad muestra arriba «Capítulo N» y una frase de contexto, para que el lector reconozca el ejercicio que vio en el libro.
- Las tres partes de cada actividad del libro (**Qué registras / Campos / Al terminar decides**) se reflejan en la pantalla en ese mismo orden.
- El asistente de IA va en un panel lateral en escritorio y en una hoja inferior en el celular.
- Estados vacíos con un ejemplo del caso de Grupo Delta, marcado como ejemplo ficticio.

---

## 10. Consideraciones técnicas

- **Alojamiento:** la ruta `/workbook` vive en el dominio cesarhcarpio.com. Si la aplicación se aloja en otro servicio, se resuelve con un proxy o redirecciones 301, nunca cambiando las rutas impresas.
- **Arquitectura multiempresa:** todos los registros llevan el id del espacio; el control de acceso se aplica en la base de datos (por ejemplo, con políticas por fila) además de en la aplicación.
- **Actividades como configuración:** los formularios se generan desde archivos de configuración bilingües (US-005), para poder ajustar campos sin tocar las pantallas.
- **IA:** llamadas desde el servidor, nunca desde el navegador con claves expuestas. Registro del uso por espacio para el límite y el control de costos. Sin datos de usuarios en registros de depuración.
- **Pagos:** proveedor externo (por ejemplo, Stripe) con su página de pago y su portal de cliente.
- **Correo:** proveedor transaccional para restablecimiento de contraseña, invitaciones, recordatorios y avisos de borrado.
- **PDF:** generación en el servidor a partir de plantillas, en ambos idiomas.
- **Borrado:** tarea programada diaria; las copias de respaldo deben tener una retención compatible con lo que promete la política de privacidad.
- **Seguridad mínima:** HTTPS, sesiones seguras, contraseñas gestionadas por el proveedor de autenticación (nunca guardadas en texto plano), protección contra fuerza bruta en el inicio de sesión, prueba automática de aislamiento entre espacios.

---

## 11. Métricas de éxito

- Las 24 rutas impresas responden correctamente el 100 % del tiempo.
- Al menos el 40 % de los visitantes que llegan por QR empieza a escribir en el ejercicio.
- Al menos el 25 % de los visitantes que empiezan un ejercicio crea una cuenta.
- Al menos el 30 % de los espacios nuevos completa una actividad con decisión en su primera semana.
- Al menos el 15 % de los espacios que inician el plan de 30 días llega a la decisión final.
- Al menos el 20 % de los experimentos (07) tiene su resultado (09) registrado.
- Al menos el 5 % de los espacios activos después de 30 días se suscribe.
- Menos del 2 % de las sugerencias del asistente se reportan como incorrectas o inútiles.

---

## 12. Preguntas abiertas

1. ¿Los USD 9,99 son por espacio de empresa (propuesta de este PRD) o por persona?
2. ¿El consultor paga su propia suscripción, usa la de cada empresa, o tiene un plan especial para acompañar a varias empresas?
3. ¿Cuántas consultas al asistente incluye el plan gratuito? (propuesta inicial: 30 al mes por espacio).
4. ¿Qué proveedor de IA y qué modelo se usarán?
5. ¿Qué plataforma aloja hoy cesarhcarpio.com? Eso define si `/workbook` se sirve directamente o con un proxy.
6. ¿Quién es el responsable legal del tratamiento de datos (tú como persona o una empresa) y qué países se consideran para la política de privacidad (EE. UU., Chile, Colombia, otros)?
7. ¿Los QR del libro apuntan directo a las rutas largas o a rutas cortas que redirigen (por ejemplo, `cesarhcarpio.com/w/07`) para QR más pequeños?
8. ¿Se ofrece al terminar el plan de 30 días alguna llamada o servicio con un consultor de Awtana?
