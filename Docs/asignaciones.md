# Asignaciones laborales y movimientos entre sedes

[Checklist y comparación con PHP](asignaciones-checklist.md). Las decisiones de esta guía prevalecen sobre la referencia PHP.

## Decisiones confirmadas

Una persona puede tener una sola vinculación por día con la empresa contratante, con sucesivos retiros y reingresos. Cada asignación pertenece a una vinculación del mismo empleado y queda dentro de su periodo. La empresa contratante puede ser distinta de la empresa donde opera. SERVIMOTOS puede contratar a alguien que trabaje en MOTOCAR y MOTOSAN. No inferir vínculos para empleados existentes.

Por cada día con ocupaciones hay exactamente una principal. La primera se marca automáticamente. El cambio de principal debe ser atómico y cubrir también periodos futuros. Si queda alguna secundaria sin principal, exigir una sustitución compatible o ajustar las fechas. Una plaza admite un único titular. Un empleado puede tener varios cargos.

Los apoyos entre empresas se registran directamente, por horas o días sin solapamientos. El encargado puede tener cualquier cargo compatible y conservar sus funciones. Ni el apoyo ni el encargo conceden permisos. Sin flujo de aprobaciones por ahora. Mantener historial individual y auditoría. Quedan fuera el organigrama histórico, contratos, nómina y la gestión integral de RR. HH.


## 1. Qué movimiento corresponde

**Una asignación indica quién ocupa una plaza y durante qué periodo.** La cobertura del puesto indica dónde puede ejercer responsabilidades. La ubicación operativa indica dónde presta servicio en un momento concreto. Los permisos se resuelven aparte.

| Situación | Operación | Efecto sobre la plaza de origen |
| --- | --- | --- |
| El empleado ocupa su primera plaza | Nueva asignación | Se reserva la plaza elegida |
| Mantiene dos responsabilidades con plazas propias | Asignación adicional | Conserva la primera |
| Cambia definitivamente de plaza | Traslado | Se cierra el periodo anterior y se abre otro |
| Ocupa una plaza libre por tiempo limitado | Asignación temporal | Puede conservar otra plaza compatible |
| Trabaja un día o unas horas en otro taller | Apoyo temporal | Conserva su plaza. Cambia la disponibilidad local |
| Sustituye al jefe durante vacaciones | Encargo | Ambos conservan sus plazas. Se delegan funciones |
| Está de vacaciones, con permiso o incapacitado | Ausencia propuesta | Conserva su plaza. Se bloquea su disponibilidad |
| Se retira del grupo | Baja del empleado | Se cierran o anulan las ocupaciones afectadas |

Una plaza corporativa que cubre tres empresas requiere una sola asignación. La cobertura por sí sola no permite saber en qué taller está trabajando el empleado.

## 2. Recorrido y vinculación laboral

La aplicación tiene 18 tablas de Organización después de las cinco [migraciones](../modules/organization/database/migrations/migrations.go). La versión PHP tiene además el flujo de cuentas y empleado_acceso_eventos, pendiente para la etapa de acceso.

1. Abrir Organización → Asignaciones → Nueva asignación y buscar por nombre o documento. También se puede entrar por Empleados → Ver → Asignaciones laborales, Asignaciones → Ver historial o Puestos → Asignar. Esta última entrada muestra reservas y lleva el puesto preseleccionado cuando está disponible.
2. Si falta vinculación, registrar empresa contratante activa y fecha de ingreso hasta hoy. Desde el selector la asignación se abre al guardar el ingreso. Desde el historial se puede guardar solo la vinculación y asignar más tarde.
3. Registrar fechas, puesto y temporalidad. La pantalla anticipa la condición de principal. El servidor la decide dentro de la transacción. Los filtros de empresa y sede del listado consultan cobertura de las plazas vigentes, incluidas las secundarias.
4. Desde el historial usar las acciones de cada periodo. Para cambiar de empresa contratante, registrar retiro, luego ingreso y nuevas asignaciones. Para cambiar solo de puesto usar Trasladar.
5. El retiro es el primer día fuera de la empresa, posterior al ingreso y hasta hoy. El intervalo de vinculación incluye el ingreso y excluye el retiro. Se admite un nuevo ingreso el día del retiro. Los autores de ingreso y retiro y el motivo quedan en vinculaciones_laborales. El perfil personal permanece activo para reingresar. La desactivación del perfil requiere cerrar la vinculación antes.

## 3. Asignaciones formales

### Datos y relaciones

Esquema en PostgreSQL 17. Una migración nueva por tabla, sin editar las ya aplicadas. Nombres físicos y rutas en español, nombres internos en inglés. El servicio usa la proyección [Period](../modules/organization/services/assignments/periods.go).

| Columna de `asignaciones` | Tipo y regla |
| --- | --- |
| `id` | BIGINT, PK autoincremental |
| `empleado_id`, `puesto_id` | BIGINT obligatorios, FK a empleados y puestos con borrado restringido |
| `vinculacion_laboral_id` | FK compuesta con empleado_id. La vinculación debe contener todo el periodo |
| `creado_por_id`, `traslado_desde_id`, `fin_anterior` | Autor, origen del traslado y fin que se restauraría al revertir |
| `fecha_inicio`, `fecha_fin` | DATE. Inicio obligatorio y fin opcional, ambos inclusivos |
| `activo` | BOOLEAN, por defecto verdadero. Falso indica anulación |
| `principal`, `temporal` | BOOLEAN independientes. Principal calculada al crear y temporal opcional |
| `estructura_cargo` | JSONB para la copia histórica de cargo, área, departamento y origen. PHP admite nulo por datos antiguos. En altas nuevas siempre capturarla en el servidor |
| `continuidad_acceso_id` | BIGINT opcional, FK a la asignación raíz, Sin borrado físico. Validar mismo empleado y puesto, sin ciclos |
| `created_at`, `updated_at` | Marcas de tiempo del registro |

El cargo determina el área y el departamento. El puesto determina la empresa y sede base, la cobertura y el puesto superior. PHP retiró de asignaciones las columnas `empresa_id`, `sede_id`, `cargo_id` y `supervisor_asignacion_id`. Evitar reintroducirlas. La copia histórica conserva los nombres al asignar. Si se reconstruye un registro antiguo con el catálogo actual, identificar el origen de esa reconstrucción.

El registro conserva puesto, cargo, área y departamento al crear. Se mantiene la jerarquía actual, sin reconstruir organigramas pasados.

### Vigencia y restricciones

Usar una fecha operativa común con zona configurada, por defecto `America/Bogota` como en PHP. Para un día D, evaluar en este orden.

| Estado calculado | Condición |
| --- | --- |
| Anulada | `activo = false` |
| Finalizada | Fin anterior a D |
| Programada | Inicio posterior a D |
| Vigente | Inicio ≤ D y fin ausente o ≥ D |

Un periodo finalizado puede conservar `activo = true`. No cambiarlo a falso al vencer. Las pantallas de ocupación actual exigen además empleado activo. El historial se consulta aunque el empleado se haya retirado. Calcular los estados al consultar, sin tarea nocturna. Las vistas reflejan el instante de la consulta. Recargar si permanecen abiertas al cambiar de fecha.

- Permitir varias secundarias y exactamente una principal por empleado en fechas coincidentes. PHP permite cero principales. Una principal también puede ser temporal.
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

### Operaciones implementadas

1. **Alta.** Seleccionar empleado activo, puesto, fechas y temporalidad. Mostrar empresa, sede, cobertura, cargo, área, departamento y superior antes de confirmar. Comprobar disponibilidad durante todo el periodo y volver a validar al guardar.
2. **Elegibilidad.** Exigir puesto y cargo activos, área y departamento habilitados, empresa base activa si existe, sede base activa y compatible con la empresa y el área mediante `sede_area`. La cobertura debe incluir al menos una empresa activa. Si posteriormente se deshabilita el área en la sede, conservar la ocupación existente, impedir nuevas altas incompatibles y revisar las plazas afectadas.
3. **Edición.** Mantener empleado, puesto e inicio originales. Permitir ajustar fin y condiciones dentro de las reglas. Los periodos finalizados o anulados quedan en el historial. Una corrección excepcional debe quedar auditada.
4. **Cambio de tipo.** Para cambiar la temporalidad de una asignación que empieza hoy o más adelante se edita el periodo completo. El formulario oculta la fecha efectiva y el servidor rechaza una fecha distinta del inicio. Si empezó antes de hoy, se exige una fecha efectiva desde hoy dentro del periodo. Hacer principal conserva su propio selector de fecha. Cerrar el tramo anterior la víspera, crear otro contiguo para el mismo empleado y puesto y enlazarlo con la raíz de continuidad. No extender el fin original por omisión. Los movimientos posteriores se enlazan al nuevo tramo. Los que cruzan el corte bloquean el cambio. Si la nueva principal es temporal, la anterior retoma la condición de principal al terminar si sigue vigente.
5. **Finalización y anulación.** Finalizar indicando el último día trabajado. PHP permite anular si el inicio es hoy o futuro. Para periodos iniciados antes de hoy exige finalización. Evitar borrado físico.
6. **Traslado.** Seleccionar una asignación de origen del mismo empleado, otro puesto y fecha efectiva. El origen debe estar vigente la víspera. Mostrar impacto y pedir motivo, con fecha efectiva dentro del periodo. Cerrar origen, crear destino y auditar ambos en una transacción. No heredar automáticamente permisos del puesto anterior.
7. **Baja.** Solicitar el primer día fuera de la empresa, hasta hoy según PHP. Cerrar la víspera los periodos que comenzaron antes y se solapan con la salida. Anular los que comienzan ese día o después. Preservar los ya concluidos. Cerrar o cancelar también movimientos afectados y bloquear el acceso vinculado cuando exista esa integración. Reactivar al empleado no debe reabrir periodos ni permisos antiguos.
8. **Reorganización.** Con historial o subordinados, impedir cambiar cargo, empresa o sede base del puesto. Impedir desactivar una plaza con ocupaciones vigentes o futuras o subordinados activos. La cobertura del superior debe incluir a sus subordinados. Revisar manualmente los apoyos antes de reducir cobertura.

### Desactivación de catálogos

[UpdateCatalog](../modules/organization/services/positions/deactivation.go) usa el mismo bloqueo transaccional que las altas y los cambios de puestos. La comprobación y la baja se realizan en una sola transacción. Las fechas laborales se calculan en Bogotá e incluyen el último día trabajado.

- Empresa, sede base, área, departamento y cargo permanecen activos si de ellos depende una asignación o un encargo vigente o futuro. Una cobertura compartida puede perder una relación secundaria si queda otra cobertura activa válida. Para las empresas con sedes seleccionadas expresamente se necesita al menos una de esas sedes activa.
- Una vinculación abierta impide desactivar la empresa. Un apoyo vigente o programado protege ambas sedes y sus empresas.
- Se conservan el historial y los puestos vacantes. Las bajas no cierran contratos ni desactivan otros registros en cascada. Altas, traslados y encargos vuelven a comprobar la estructura del puesto de destino.

### Validación y filtros

El [handler de escritura](../modules/organization/handlers/employeeassignments/store.go) comparte un [request](../modules/organization/requests/assignments/save.go) entre las acciones. `Validate` decodifica y normaliza el motivo. `Check(action)` reúne los errores de fechas, selecciones, versión y motivos según la operación. El servicio comprueba las reglas laborales dentro de la transacción. Los mensajes se muestran junto al campo correspondiente. La clave `form` identifica conflictos generales como versiones obsoletas o periodos sin principal. Las bajas rechazadas usan `active`.

[ScopeFilters](../resources/js/pages/organization/assignments/ScopeFilters.tsx) compara identificadores de empresa, sede, área, departamento, cargo y puesto. Los nombres repetidos se distinguen con contexto e ID. «Sin departamento» agrupa cargos sin departamento. Cambiar de empresa elimina una selección de sede incompatible. El filtro visual no concede permisos.

### Ejemplo de traslado definitivo

Una persona ocupa MECÁNICO 01 en UMA - SM desde el 1 de enero. Se traslada a MECÁNICO 03 de Sede Norte el 1 de julio. El primer registro termina el 30 de junio y el segundo comienza el 1 de julio. El supervisor se obtiene de la nueva jerarquía desde esa fecha. Si la plaza destino está reservada en parte del periodo, se rechaza todo el movimiento y el origen permanece intacto.

**Caso adicional.** Si se cancela un traslado programado, anular el destino no restaura por sí solo el fin anterior. Guardar en el evento los dos identificadores y el fin previo. Ofrecer una reversión explícita que compruebe si la plaza de origen sigue libre para restaurar ese intervalo. Si hay conflicto, mostrarlo y no sobrescribir otra reserva.

## 4. Movimientos operativos

### Un mecánico presta apoyo el 15 de julio

El titular de MECÁNICO 01 de UMA - SM presta apoyo en Sede Norte. Registrar la asignación de origen, destino, periodo y motivo. Si es un día completo, el intervalo local empieza el 15 a las 00:00 y termina el 16 a las 00:00, sin incluir ese último instante.

| Día | Plaza de origen | Disponibilidad en UMA - SM | Disponibilidad en Norte |
| --- | --- | --- | --- |
| 14 | Ocupada por el titular | Habitual | Sin apoyo |
| 15 | Sigue ocupada | En apoyo externo | Disponible por apoyo |
| 16 | Sigue ocupada | Habitual | Sin apoyo |

El taller de destino puede tener todas sus plazas ocupadas. No se crea una plaza extra, no se libera la plaza de origen y no cambia el contador de asignaciones. El regreso se deduce del fin del intervalo. La disponibilidad sigue sujeta a turno, ausencias y trabajo ya comprometido. Si presta apoyo de 13:00 a 17:00, solo cambia ese tramo. Una orden de trabajo debe conservar dónde y cuándo se ejecutó, incluso después del regreso.

### Tablas y alcance

| Tabla | Datos específicos | Qué resuelve |
| --- | --- | --- |
| `apoyos_temporales` | `asignacion_id` FK de origen, `sede_destino_id` FK, sede operativa de origen si no se puede deducir | Disponibilidad temporal en otro taller sin ocupar una segunda plaza |
| `encargos_temporales` | `asignacion_id` del encargado, `puesto_destino_id` FK, registro independiente de la ausencia | Delegación de funciones, sin sustituir al titular en plantilla |
| `ausencias` | `empleado_id` FK y tipo de ausencia | Vacaciones, permisos e incapacidades que afectan a la persona aunque tenga varias plazas |
| `empleado_acceso_eventos` | Tabla pendiente de PHP con empleado, cuenta, autor, tipo, nombre y correo de cuenta en el momento del evento y fecha | Auditoría de vinculación y acceso. Separada del historial laboral |

Las tres tablas incluyen inicio, fin, motivo, activo, empleado, autor y marcas de tiempo. Una cancelación deja activo en falso. Al terminar anticipadamente queda el fin original, el autor y el tramo ejecutado. El estado se calcula al consultar. No registrar diagnósticos ni datos clínicos en el motivo.

**Modelo temporal.** Mantener fechas inclusivas para ocupaciones formales y usar intervalos de tiempo `[inicio, fin)` para los movimientos. Validar inicio anterior a fin. Para un día completo usar la medianoche local siguiente. Convertir la fecha final inclusiva de la asignación a ese mismo límite al comparar. Todas las ausencias requieren fin. No modelar ausencias como vacantes.

### Reglas de apoyo, encargo y ausencia

- El intervalo de apoyo o encargo debe estar cubierto por una asignación válida del empleado. Si se divide por cambio de tipo, dividir o enlazar los movimientos afectados en la misma transacción. En un traslado o baja, mostrar los conflictos antes de confirmar y evitar movimientos huérfanos.
- Para apoyo, elegir sede activa y distinta de la ubicación de origen. En taller se requiere exigir área habilitada en destino y cargo de origen activo. Si no existe sede base, pedir origen explícito. Permitir apoyos fuera de la empresa de origen con registro explícito. Nunca ampliar permanentemente la cobertura para resolver un día de apoyo.
- Evitar dos apoyos incompatibles del mismo empleado, aunque procedan de asignaciones distintas. Una ausencia bloquea el trabajo del periodo. Se bloquea cualquier cruce entre movimientos del empleado. Se permite que uno termine a la misma hora a la que comienza el siguiente.
- En un encargo por vacaciones, la jefatura sigue ocupada por su titular. Registrar quién asume las funciones y el plazo. Impedir dos encargados efectivos para el mismo puesto al mismo tiempo, la autosupervisión y los ciclos de delegación. Puede mantener sus funciones habituales.
- Supervisión efectiva actual: primero un encargo vigente y autorizado, después el titular disponible y luego el primer superior habilitado y ocupado de la cadena. Saltar a la misma persona y detectar ciclos. Si no hay candidato, mostrar «Sin supervisor disponible». Distinguir jefe estructural de supervisor provisional. No modificar el árbol para cubrir una ausencia.
- Separar en Sedes el personal de plantilla, el apoyo recibido y el apoyo enviado. En Posventa conservar empleado, sede de ejecución, referencia al movimiento cuando aplique y tiempo trabajado. No deducir productividad histórica a partir de la sede actual.

**Disponibilidad por horas.** Antes de prometer disponibilidad real, definir jornada, turnos, desplazamientos y reservas de órdenes. Si Posventa no ofrece esa información, mostrar «En apoyo» o «Sin ausencia registrada» y evitar afirmar que está libre. Si se requiere planificación, evaluar un calendario de turnos en una fase independiente.

## 5. Integridad, historial y acceso

El [servicio](../modules/organization/services/assignments/write.go) usa una transacción, el mismo bloqueo de organización que el guardado de puestos y bloqueo del empleado. PostgreSQL protege las exclusiones por rangos. El servicio compara la unión de todos los periodos activos con la unión de los principales para detectar días sin principal, incluidos los futuros. Las escrituras directas por fuera del servicio omiten esta última validación.

El servidor verifica la pertenencia del registro al empleado y la versión al editar asignaciones. En puesto_eventos se registra el autor, tipo, fecha, motivo y cambio con el identificador de transacción. Una reserva incompatible revierte toda la operación. Las vinculaciones y movimientos conservan sus propios autores. La auditoría de puestos se consulta en base de datos.

Las rutas usan la autenticación de Organización. No hay permisos específicos de RR. HH. ni revocación de cuentas por retiro todavía. Quien pueda acceder al módulo también puede consultar y modificar datos laborales. Una futura separación por rol debe cubrir las lecturas y las escrituras. Las asignaciones y movimientos no conceden permisos de sistema.

## 6. Pantallas y rutas

- [Historial](../resources/js/pages/organization/assignments/History.tsx) y [formulario](../resources/js/pages/organization/assignments/AssignmentDialog.tsx). Cada empleado tiene pestaña propia. General muestra identificación y contacto. Asignaciones laborales reúne vinculaciones y periodos. Movimientos muestra apoyos, encargos y ausencias. Acceso al sistema es una vista previa deshabilitada.
- Empleados y Asignaciones comparten indicadores. Los totales incluyen a los empleados inactivos. Con varias es un subconjunto de Con asignación. Puestos calcula vacantes como activos menos ocupados.
- Sedes → Personal distingue plantilla, cobertura, ausencias y apoyos. Un apoyo fuera de cobertura no incrementa los puestos de la sede. Puestos → Ver abre información general, ocupación, jerarquía y eventos del puesto. Organigrama muestra titulares, encargos y supervisión actuales.
- Las [rutas](../modules/organization/routes/web.go) de escritura parten de /organizacion/empleados/{employee}. POST vinculaciones, vinculaciones/{record}/retiros, asignaciones, apoyos, encargos, ausencias y movimientos/{record}/cancelaciones. PUT asignaciones/{record} modifica condiciones. POST sobre esa misma ruta con el sufijo principal, traslados, reversiones, anulaciones o finalizaciones ejecuta cada operación.

## 7. Verificación

Consultar el [checklist](asignaciones-checklist.md), la [prueba HTTP](../tests/feature/organization/assignments/lifecycle_test.go) y las [pruebas del formulario](../tests/frontend/organization/assignments/Dialog.test.tsx). Las simulaciones previas son casos de diseño, independientes de las pruebas automatizadas.

## 8. Referencias para contrastar con PHP

En el proyecto de referencia `~/projects/grupo-perdomo`, consultar bajo `Modules/Organizacion/`:

- `database/migrations/` con las migraciones 000012 a 000019 y `2026_12_12_000003_add_access_continuity_to_asignaciones.php`. Revisar el resultado acumulado, especialmente el retiro de columnas antiguas en 000016.
- `app/Models/Asignacion.php`, `Puesto.php` y `Cargo.php` para vigencia, estructura histórica y elegibilidad.
- `app/Http/Controllers/AsignacionController.php` y `app/Http/Requests/AsignacionRequest.php` para perfil, historial, formulario y reglas.
- `app/Support/GuardarAsignacion.php`, `CerrarAsignaciones.php`, `FechaOperativa.php`, `SupervisorResolver.php`, `CoberturaPuesto.php` y `AccesoEmpleado.php`.

Fuera del módulo, revisar `app/Support/AccesoPorAlcance.php` y `tests/Feature/Organizacion/AsignacionesTest.php`. Los casos de apoyo, encargo y ausencia descritos aquí amplían esa referencia.
