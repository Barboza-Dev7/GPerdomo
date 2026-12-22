# Asignaciones laborales y movimientos entre sedes

Guía de diseño de Organización para GPerdomo. Esta guía distingue el estado actual de Go, el comportamiento de referencia de PHP y las ampliaciones propuestas. Las reglas marcadas como propuestas requieren implementación. Las decisiones operativas pendientes se recogen al final.

## 1. Qué movimiento corresponde

**Una asignación indica quién ocupa una plaza y durante qué periodo.** La cobertura del puesto indica dónde puede ejercer responsabilidades. La ubicación operativa indica dónde presta servicio en un momento concreto. Los permisos se resuelven aparte.

| Situación | Operación | Efecto sobre la plaza de origen |
| --- | --- | --- |
| El empleado ocupa su primera plaza | Nueva asignación | Se reserva la plaza elegida |
| Mantiene dos responsabilidades con plazas propias | Asignación adicional | Conserva la primera |
| Cambia definitivamente de plaza | Traslado | Se cierra el periodo anterior y se abre otro |
| Ocupa una plaza libre por tiempo limitado | Asignación temporal | Puede conservar otra plaza compatible |
| Trabaja un día o unas horas en otro taller | Apoyo temporal propuesto | Conserva su plaza. Cambia la disponibilidad local |
| Sustituye al jefe durante vacaciones | Encargo propuesto | Ambos conservan sus plazas. Se delegan funciones |
| Está de vacaciones, con permiso o incapacitado | Ausencia propuesta | Conserva su plaza. Se bloquea su disponibilidad |
| Se retira del grupo | Baja del empleado | Se cierran o anulan las ocupaciones afectadas |

Una plaza corporativa que cubre tres empresas requiere una sola asignación. La cobertura por sí sola no permite saber en qué taller está trabajando el empleado.

## 2. Punto de partida

En Go están registradas 13 tablas propias de Organización en [las migraciones](../modules/organization/database/migrations/migrations.go). Hay catálogos, configuración de sedes, cargos, puestos, cobertura, jerarquía, eventos de puesto y empleados. La columna opcional y única `empleados.user_id` ya permite vincular una cuenta. No hay que volver a crearla.

| Componente actual | Cambio necesario |
| --- | --- |
| [Panel](../resources/js/pages/organization/Index.tsx) y [rutas](../modules/organization/routes/web.go) | Ya se puede consultar el [listado](../resources/js/pages/organization/assignments/Index.tsx) y abrir el [historial por empleado](../resources/js/pages/organization/assignments/History.tsx). Pendientes la persistencia y los movimientos |
| [Listado de empleados](../modules/organization/handlers/employees/index.go) | El contador de asignaciones queda en cero. Calcular vigencia y devolver los datos del puesto destacado |
| [Listado de puestos](../resources/js/pages/organization/positions/Index.tsx) | Ocupados figura en cero y vacantes equivale a activos. Consultar ocupación real |
| [Edición de empleados](../modules/organization/services/employees/update.go) | Incorporar fecha efectiva de salida, cierre de periodos y control de acceso |
| [Validación de puestos](../modules/organization/services/positions/validation.go) | Añadir protección de plazas con historial, ocupaciones futuras y movimientos pendientes |
| [Guardado de puestos](../modules/organization/services/positions/save.go) | Reutilizar la auditoría y coordinar bloqueos con los cambios de jerarquía |
| Sedes, Organigrama y Posventa | Consumir la misma lógica de vigencia, cobertura, supervisión y disponibilidad |

En PHP, las dos tablas de Organización pendientes de trasladar son `asignaciones` y `empleado_acceso_eventos`. Apoyos, encargos y ausencias son ampliaciones propuestas para Go. La gestión de permisos pertenece a otra etapa.

## 3. Asignaciones formales

### Datos y relaciones

Crear directamente el esquema final en PostgreSQL 17. Una migración nueva por tabla, sin editar las ya aplicadas. Nombres físicos y rutas en español, nombres internos en inglés. Modelo Go propuesto `Assignment`.

| Columna de `asignaciones` | Tipo y regla |
| --- | --- |
| `id` | BIGINT, PK autoincremental |
| `empleado_id`, `puesto_id` | BIGINT obligatorios, FK a empleados y puestos con borrado restringido |
| `fecha_inicio`, `fecha_fin` | DATE. Inicio obligatorio y fin opcional, ambos inclusivos |
| `activo` | BOOLEAN, por defecto verdadero. Falso indica anulación |
| `principal`, `temporal` | BOOLEAN independientes, por defecto falso. Exigir elección explícita en el formulario |
| `estructura_cargo` | JSONB propuesto para la copia histórica de cargo, área, departamento y origen. PHP admite nulo por datos antiguos. En altas nuevas siempre capturarla en el servidor |
| `continuidad_acceso_id` | BIGINT opcional, FK a la asignación raíz, ON DELETE SET NULL como en PHP. Validar mismo empleado y puesto, sin ciclos |
| `created_at`, `updated_at` | Marcas de tiempo del registro |

El cargo determina el área y el departamento. El puesto determina la empresa y sede base, la cobertura y el puesto superior. PHP retiró de asignaciones las columnas `empresa_id`, `sede_id`, `cargo_id` y `supervisor_asignacion_id`. Evitar reintroducirlas. La copia histórica conserva los nombres al asignar. Si se reconstruye un registro antiguo con el catálogo actual, identificar el origen de esa reconstrucción.

La copia del cargo no conserva por sí sola cambios de cobertura, nombre del puesto ni supervisor. Para informes históricos, registrar también la ubicación, cobertura y superior en los eventos al crear o reorganizar el puesto. Si se necesitan reconstrucciones a cualquier fecha, definir vigencia de esos cambios antes de ofrecer ese informe.

### Vigencia y restricciones

Usar una fecha operativa común con zona configurada, por defecto `America/Bogota` como en PHP. Para un día D, evaluar en este orden.

| Estado calculado | Condición |
| --- | --- |
| Anulada | `activo = false` |
| Finalizada | Fin anterior a D |
| Programada | Inicio posterior a D |
| Vigente | Inicio ≤ D y fin ausente o ≥ D |

Un periodo finalizado puede conservar `activo = true`. No cambiarlo a falso al vencer. Las pantallas de ocupación actual exigen además empleado activo. El historial se consulta aunque el empleado se haya retirado. Calcular los estados al consultar, sin tarea nocturna. Refrescar vistas abiertas al cambiar de día.

- Permitir varias secundarias y como máximo una principal por empleado en fechas coincidentes. PHP permite cero principales. Una principal también puede ser temporal.
- Exigir fin cuando `temporal = true` y fin mayor o igual al inicio cuando exista. Un periodo de un solo día es válido.
- Una plaza admite un solo ocupante por fecha, incluso al programar movimientos futuros. La fecha final sigue ocupada. También proteger periodos históricos contra altas retroactivas incompatibles.
- Usar validación previa para mensajes claros y dos restricciones de exclusión en PostgreSQL para las escrituras simultáneas. Conservar el criterio de PHP con rangos inclusivos y fin nulo ilimitado.

```sql
CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio),
CHECK (NOT temporal OR fecha_fin IS NOT NULL),
CONSTRAINT asignaciones_puesto_periodo_excl EXCLUDE USING gist (
    numrange(puesto_id, puesto_id, '[]') WITH &&,
    daterange(fecha_inicio, fecha_fin, '[]') WITH &&
) WHERE (activo),
CONSTRAINT asignaciones_principal_periodo_excl EXCLUDE USING gist (
    numrange(empleado_id, empleado_id, '[]') WITH &&,
    daterange(fecha_inicio, fecha_fin, '[]') WITH &&
) WHERE (activo AND principal)
```

Son fragmentos para la definición de tabla. Añadir índices de consulta por empleado y por puesto con `activo, fecha_inicio`, y por `continuidad_acceso_id, fecha_inicio`. No crear una restricción única permanente sobre empleado y puesto. Un empleado puede volver a ocupar la misma plaza en otro periodo.

### Operaciones que debe soportar Go

1. **Alta.** Seleccionar empleado activo, puesto, fechas, principal o secundaria y temporalidad. Mostrar empresa, sede, cobertura, cargo, área, departamento y superior antes de confirmar. Comprobar disponibilidad durante todo el periodo y volver a validar al guardar.
2. **Elegibilidad.** Exigir puesto y cargo activos, área y departamento habilitados, empresa base activa si existe, sede base activa y compatible con la empresa y el área mediante `sede_area`. La cobertura debe incluir al menos una empresa activa. Si posteriormente se deshabilita el área en la sede, conservar la ocupación existente, impedir nuevas altas incompatibles y advertir al responsable.
3. **Edición.** Mantener empleado, puesto e inicio originales. Permitir ajustar fin y condiciones dentro de las reglas. Los periodos finalizados o anulados quedan en el historial. Una corrección excepcional debe quedar auditada.
4. **Cambio de tipo.** Si empezó antes de hoy y cambia principal o temporal, elegir fecha efectiva desde hoy dentro del periodo. Cerrar el tramo anterior la víspera, crear otro contiguo para el mismo empleado y puesto y enlazarlo con la raíz de continuidad. No extender el fin original por omisión. Revisar movimientos que crucen ese corte.
5. **Finalización y anulación.** Finalizar indicando el último día trabajado. PHP permite anular si el inicio es hoy o futuro. Para periodos iniciados antes de hoy exige finalización. Evitar borrado físico.
6. **Traslado.** Seleccionar una asignación de origen del mismo empleado, otro puesto y fecha efectiva. El origen debe estar vigente la víspera. Mostrar impacto y pedir motivo, con observaciones opcionales como mejora. Cerrar origen, crear destino y auditar ambos en una transacción. No heredar automáticamente permisos del puesto anterior.
7. **Baja.** Solicitar el primer día fuera de la empresa, hasta hoy según PHP. Cerrar la víspera los periodos que comenzaron antes y se solapan con la salida. Anular los que comienzan ese día o después. Preservar los ya concluidos. Cerrar o cancelar también movimientos afectados y bloquear el acceso vinculado cuando exista esa integración. Reactivar al empleado no debe reabrir periodos ni permisos antiguos.
8. **Reorganización.** Con historial o subordinados, impedir cambiar cargo, empresa o sede base del puesto. Impedir desactivar una plaza con ocupaciones vigentes o futuras o subordinados activos. Validar el impacto de reducir cobertura o cambiar de superior.

### Ejemplo de traslado definitivo

Una persona ocupa MECÁNICO 01 en UMA - SM desde el 1 de enero. Se traslada a MECÁNICO 03 de Sede Norte el 1 de julio. El primer registro termina el 30 de junio y el segundo comienza el 1 de julio. El supervisor se obtiene de la nueva jerarquía desde esa fecha. Si la plaza destino está reservada en parte del periodo, se rechaza todo el movimiento y el origen permanece intacto.

**Caso adicional.** Si se cancela un traslado programado, anular el destino no restaura por sí solo el fin anterior. Guardar en el evento los dos identificadores y el fin previo. Ofrecer una reversión explícita que compruebe si la plaza de origen sigue libre para restaurar ese intervalo. Si hay conflicto, mostrarlo y no sobrescribir otra reserva.

## 4. Movimientos operativos propuestos

### Un mecánico presta apoyo el 15 de julio

El titular de MECÁNICO 01 de UMA - SM presta apoyo en Sede Norte. Registrar la asignación de origen, destino, periodo y motivo. Si es un día completo, el intervalo local empieza el 15 a las 00:00 y termina el 16 a las 00:00, sin incluir ese último instante.

| Día | Plaza de origen | Disponibilidad en UMA - SM | Disponibilidad en Norte |
| --- | --- | --- | --- |
| 14 | Ocupada por el titular | Habitual | Sin apoyo |
| 15 | Sigue ocupada | En apoyo externo | Disponible por apoyo |
| 16 | Sigue ocupada | Habitual | Sin apoyo |

El taller de destino puede tener todas sus plazas ocupadas. No se crea una plaza extra, no se libera la plaza de origen y no cambia el contador de asignaciones. El regreso se deduce del fin del intervalo. La disponibilidad sigue sujeta a turno, ausencias y trabajo ya comprometido. Si presta apoyo de 13:00 a 17:00, solo cambia ese tramo. Una orden de trabajo debe conservar dónde y cuándo se ejecutó, incluso después del regreso.

### Tablas propuestas y alcance

| Tabla | Datos específicos | Qué resuelve |
| --- | --- | --- |
| `apoyos_temporales` | `asignacion_id` FK de origen, `sede_destino_id` FK, sede operativa de origen si no se puede deducir | Disponibilidad temporal en otro taller sin ocupar una segunda plaza |
| `encargos_temporales` | `asignacion_id` del encargado, `puesto_destino_id` FK, vínculo opcional a la ausencia que lo origina | Delegación de funciones, sin sustituir al titular en plantilla |
| `ausencias` | `empleado_id` FK y tipo de ausencia | Vacaciones, permisos e incapacidades que afectan a la persona aunque tenga varias plazas |
| `empleado_acceso_eventos` | Tabla pendiente de PHP con empleado, cuenta, autor, tipo, nombre y correo de cuenta en el momento del evento y fecha | Auditoría de vinculación y acceso. Separada del historial laboral |

Para las tres tablas operativas se proponen `id`, `inicio` y `fin` de tipo TIMESTAMPTZ, motivo, observaciones opcionales, estado, `creado_por_id` y marcas de tiempo. Si hay aprobación, registrar quién decidió y cuándo. Distinguir solicitud, aprobación, rechazo y cancelación de la vigencia calculada. Un movimiento pendiente no concede derechos ni cambia disponibilidad. Para acortar uno ya iniciado, conservar el tiempo ejecutado y auditar el fin anticipado.

**Modelo temporal propuesto.** Mantener fechas inclusivas para ocupaciones formales y usar intervalos de tiempo `[inicio, fin)` para los movimientos. Validar inicio anterior a fin. Para un día completo usar la medianoche local siguiente. Convertir la fecha final inclusiva de la asignación a ese mismo límite al comparar. Definir si se admitirán ausencias sin fin conocido. No modelar ausencias como vacantes.

### Reglas de apoyo, encargo y ausencia

- El intervalo de apoyo o encargo debe estar cubierto por una asignación válida del empleado. Si se divide por cambio de tipo, dividir o enlazar los movimientos afectados en la misma transacción. En un traslado o baja, mostrar los conflictos antes de confirmar y evitar movimientos huérfanos.
- Para apoyo, elegir sede activa y distinta de la ubicación de origen. Propuesta inicial para taller: exigir área habilitada en destino y cargo compatible. Si no existe sede base, pedir origen explícito. Si pertenece a otra empresa o excede la cobertura ordinaria, exigir una decisión autorizada antes de habilitarlo. Nunca ampliar permanentemente la cobertura para resolver un día de apoyo.
- Evitar dos apoyos incompatibles del mismo empleado, aunque procedan de asignaciones distintas. Una ausencia bloquea el trabajo del periodo. Si se registra después de aprobar un movimiento, resolver el conflicto explícitamente. Hasta definir la operación, rechazar solapamientos ambiguos entre apoyo y encargo.
- En un encargo por vacaciones, la jefatura sigue ocupada por su titular. Registrar quién asume las funciones y el plazo. Impedir dos encargados efectivos para el mismo puesto al mismo tiempo, la autosupervisión y los ciclos de delegación. Definir si el encargado mantiene su carga habitual o deja de estar disponible para ella.
- Propuesta de supervisión efectiva por fecha: primero un encargo vigente y autorizado, después el titular disponible y luego el primer superior habilitado y ocupado de la cadena. Saltar a la misma persona y detectar ciclos. Si no hay candidato, mostrar «Sin supervisor disponible». Distinguir jefe estructural de supervisor provisional. No modificar el árbol para cubrir una ausencia.
- Separar en Sedes el personal de plantilla, el apoyo recibido y el apoyo enviado. En Posventa conservar empleado, sede de ejecución, referencia al movimiento cuando aplique y tiempo trabajado. No deducir productividad histórica a partir de la sede actual.

**Disponibilidad por horas.** Antes de prometer disponibilidad real, definir jornada, turnos, desplazamientos y reservas de órdenes. Si Posventa no ofrece esa información, mostrar «En apoyo» o «Sin ausencia registrada» y evitar afirmar que está libre. Si se requiere planificación, evaluar un calendario de turnos en una fase independiente.

## 5. Integridad, historial y acceso

### Operaciones simultáneas

- Transacción única para cambios relacionados. Bloquear empleado, asignaciones afectadas y puestos en orden estable por ID, como hace PHP. Coordinar el orden con los servicios de puestos y bajas. Volver a comprobar vigencia, cobertura y reservas bajo bloqueo. Para conflictos de apoyo frente a ausencia, todos los escritores deben bloquear al mismo empleado.
- Verificar que la asignación de la URL y el origen sean del empleado solicitado. El servidor determina autor, estados derivados, estructura histórica y cobertura. Evitar confiar en datos calculados por el navegador.
- Las restricciones de exclusión protegen incluso si dos usuarios guardan a la vez. Traducir cada conflicto al campo correspondiente. Prevenir doble envío, controlar ediciones desactualizadas y revertir la operación completa si falla la auditoría.
- Reutilizar `puesto_eventos` para alta, cambio, cierre, anulación, traslado, reversión y baja. Conservar autor, fecha de registro, fecha efectiva, motivo, valores anterior y posterior, identificadores relacionados y un identificador común por operación. Los eventos originales de PHP incluyen `asignado`, `ocupacion_actualizada`, `asignacion_anulada`, `tipo_asignacion_actualizado`, `traslado` y `salida`.
- Para ausencias sin puesto y decisiones sobre movimientos, valorar una bitácora adicional `movimiento_eventos` si se necesita trazabilidad de cada transición. No duplicar en ella los eventos ya cubiertos. Restringir información sensible de ausencias y evitar detalles médicos en vistas de taller.

### Permisos

Autenticar y comprobar permiso por acción y alcance para consultar, crear, modificar, trasladar, aprobar y anular. Comprobar origen y destino. Una asignación, un apoyo o un encargo no otorgan acceso por sí solos. El alcance efectivo no debe exceder lo aprobado ni la cobertura vigente aplicable. Cualquier excepción temporal debe ser explícita, limitada a las acciones y sedes autorizadas, vencer con el movimiento y revocarse al cancelarlo.

En PHP, la continuidad enlaza tramos contiguos del mismo empleado y puesto. Permite evaluar autorizaciones existentes sin perder la referencia al periodo inicial. No copiar permisos a otra plaza por traslado. Quedan pendientes en Go la gestión de cuentas, roles, alcance, revocaciones y auditoría de acceso. Revisar `cargo_rol`, `autorizaciones_acceso`, `actividad_acceso`, `sesiones_revocadas` y los campos de bloqueo de usuarios al abordar esa etapa.

## 6. Pantallas y organización del código

| Vista | Acciones y consultas |
| --- | --- |
| Empleados | Conservar Editar para datos personales. Añadir Ver con General, Asignaciones, Movimientos e Historial. En la baja pedir fecha efectiva y mostrar el impacto |
| Asignaciones | Pestaña interna con **Nueva asignación** en el encabezado, búsqueda por persona o documento, filtros por empresa, sede, área, departamento, cargo, puesto, estado y fecha. Gestionar abre el historial del empleado |
| Puestos | Ver ficha, cobertura, jerarquía, ocupante a la fecha, reservas futuras y eventos. Asignar empleado precarga la plaza |
| Sedes | Personal por fecha, separado por pertenencia y presencia operativa. Diferenciar plazas locales y corporativas |
| Organigrama | Vista por fecha con titular, vacantes, encargos y supervisores provisionales |
| Posventa | Consultar dónde puede operar una persona en un intervalo antes de asignarle trabajo |

Usar un solo modal lateral desde Empleados, Puestos y Asignaciones. Precargar el contexto conocido. Mostrar datos del puesto elegido, conflictos del periodo y resumen antes de guardar. Ofrecer acciones separadas para trasladar, finalizar, anular, registrar apoyo y encargar. Conservar el historial tras cada acción.

**Indicadores.** Contar empleados distintos con cero, una o varias asignaciones vigentes. «Con varias» es un subconjunto de «Con asignación». Mantener el mismo universo para todos los totales y aclarar si incluye inactivos. Destacar la principal y, si falta, la de inicio más antiguo con desempate por ID. Contar plazas activas ocupadas por empleados activos y calcular vacantes como activas menos ocupadas. Una plaza puede estar vacante hoy y reservada mañana. Un apoyo o encargo no aumenta las plazas ocupadas.

**Estructura propuesta.** Mantener los paquetes de `modules/organization/`. Usar `models/assignment.go`, `requests/assignments/`, `services/assignments/` y handlers de recurso pequeños. Compartir las consultas de vigencia y disponibilidad entre pantallas, con paginación y sin consultas por fila. Registrar la vista `organization/assignments/Index` en [tabs.ts](../resources/js/components/Panel/tabs.ts) y las pantallas bajo `resources/js/pages/organization/assignments/`.

| Ruta propuesta | Uso |
| --- | --- |
| GET `/organizacion/asignaciones` | Listado y filtros |
| GET / POST `/organizacion/empleados/{employee}/asignaciones` | Historial y alta |
| PUT `/organizacion/empleados/{employee}/asignaciones/{assignment}` | Ajustar condiciones o fin |
| POST `…/{assignment}/traslados`, `…/{assignment}/finalizaciones`, `…/{assignment}/anulaciones` | Operaciones explícitas con validación y auditoría propias |

Para los movimientos posteriores, crear recursos independientes de apoyos, encargos y ausencias. No implementar borrado físico desde la interfaz.

## 7. Orden de implementación y pruebas de aceptación

1. **Ocupación formal.** Migración de asignaciones, restricciones, modelo, consultas por fecha, alta y edición. Probar un día, fin abierto, fechas consecutivas, temporal sin fin, dos secundarias, dos principales y dos solicitudes concurrentes por una plaza.
2. **Historial y cambios.** Implementar traslado, cambio de tipo, finalización, anulación, baja, auditoría y protección de puestos. Verificar que un destino ocupado revierte el cierre de origen, que una reversión no pisa reservas, que se conserva el cargo histórico y que una baja no borra el pasado.
3. **Integración.** Conectar listado, ficha de empleado, detalle de puesto, Personal de sedes y organigrama. Probar filtros de grupo y multiempresa, contadores sin duplicados, fecha local cerca de medianoche UTC, cambios de día y supervisor provisional.
4. **Apoyos.** Validar el caso de un mecánico durante un día y por horas, regreso automático, solapamientos desde distintas asignaciones, origen sin sede fija, destino sin plazas libres y denegación entre empresas sin autorización.
5. **Ausencias y encargos.** Registrar ausencias antes de automatizar reemplazos. Probar sustitución de jefe, fin anticipado, titular aún ausente, doble encargo, autosupervisión y convivencia con órdenes ya programadas.
6. **Acceso y Posventa.** Integrar permisos acotados, caducidad y auditoría antes de habilitar operaciones delegadas. Probar pérdida de acceso por traslado, cancelación o baja, y conservación de la sede histórica de cada servicio.

En cada etapa probar permisos y pertenencia de los registros, además de los casos exitosos. Usar pruebas HTTP con PostgreSQL y pruebas de componentes. Verificar compilación antes de avisar al responsable para que aplique la migración local.

## 8. Decisiones operativas pendientes

Las siguientes recomendaciones no constituyen reglas aprobadas. No bloquean el desarrollo de la ocupación formal.

| Pregunta para el grupo | Propuesta inicial |
| --- | --- |
| ¿Puede un mecánico trabajar en dos sedes el mismo día? | Admitir intervalos por horas sin solapamiento y definir tiempo de traslado |
| ¿Puede haber apoyos entre SERVIMOTOS, MOTOCAR y MOTOSAN? | Requerir autorización explícita de origen y destino. No habilitar por defecto |
| ¿Quién sustituye a un jefe ausente y qué puede aprobar? | Encargo con fechas y funciones delimitadas. Usar la cadena provisional si falta un encargado |
| ¿Se permiten dos cargos permanentes simultáneos? | Conservar el criterio de PHP, con varias plazas compatibles y como máximo una principal |
| ¿Qué ocurre con una persona sin principal o sin sede base? | Permitirlo para puestos corporativos. Exigir ubicación operativa para trabajo presencial |
| ¿Quién aprueba, corrige o revierte movimientos y desde qué fecha? | Distinguir solicitud y aprobación cuando cambien responsabilidades o empresas. Registrar motivo y autor |
| ¿Puede una orden iniciada continuar tras el fin del apoyo? | Validar el periodo completo y exigir reprogramación o prórroga explícita ante conflicto |

## 9. Referencias para contrastar con PHP

En el proyecto de referencia `~/projects/grupo-perdomo`, consultar bajo `Modules/Organizacion/`:

- `database/migrations/` con las migraciones 000012 a 000019 y `2026_12_12_000003_add_access_continuity_to_asignaciones.php`. Revisar el resultado acumulado, especialmente el retiro de columnas antiguas en 000016.
- `app/Models/Asignacion.php`, `Puesto.php` y `Cargo.php` para vigencia, estructura histórica y elegibilidad.
- `app/Http/Controllers/AsignacionController.php` y `app/Http/Requests/AsignacionRequest.php` para perfil, historial, formulario y reglas.
- `app/Support/GuardarAsignacion.php`, `CerrarAsignaciones.php`, `FechaOperativa.php`, `SupervisorResolver.php`, `CoberturaPuesto.php` y `AccesoEmpleado.php`.

Fuera del módulo, revisar `app/Support/AccesoPorAlcance.php` y `tests/Feature/Organizacion/AsignacionesTest.php`. Los casos de apoyo, encargo y ausencia descritos aquí amplían esa referencia.
