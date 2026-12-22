# Auditoría de Organización

22 de diciembre de 2026 · Base revisada `2a353ac` · [Índice](README.md) · [Reglas de asignaciones](asignaciones.md) · [Checklist de implementación](asignaciones-checklist.md)

**Dictamen.** La revisión detectó tres fallos de navegación y se corrigieron los tres. Recomiendo mantener abierto el cierre funcional hasta resolver la discrepancia de fechas, validar qué ocurre al desactivar catálogos con ocupación y corregir los indicadores provisionales. El uso por perfiles con distintos permisos necesita controles de acceso antes de ampliar el despliegue.

No se cambiaron reglas de negocio, datos de desarrollo, rutas ni migraciones. Se consultó PostgreSQL local en modo de solo lectura. Todas las escrituras de prueba usaron copias de pruebas y transacciones reversibles.

## Alcance y evidencia

Las marcas indican trabajo de auditoría realizado. Los hallazgos abiertos tienen su propia lista al final.

- [x] Revisar la presentación de 21 estados de pantalla con datos sintéticos y CSS compilado.
- [x] Revisar controles y enlaces y ejercitar búsquedas, filtros, secciones y pestañas en React.
- [x] Inventariar las 18 tablas y contrastar restricciones y datos locales.
- [x] Probar siete desactivaciones con un puesto ocupado.
- [x] Ensayar contención con dos sesiones reales de PostgreSQL.
- [x] Medir cuatro lecturas con 50 y 500 empleados y revisar las consultas.
- [x] Identificar componentes reutilizados y lógica repetida.
- [x] Actualizar las guías de arquitectura, frontend, backend, pruebas y el checklist de asignaciones.

### Navegación corregida

Las tres reproducciones fallaban antes de la corrección y pasan después. Están en [Audit.test.tsx](../tests/frontend/organization/Audit.test.tsx).

| Recorrido | Resultado anterior | Corrección y comprobación |
| --- | --- | --- |
| Abrir General de una persona, cambiar de pestaña e iniciar una asignación para esa misma persona | Se reutilizaba el perfil sin abrir el formulario | [History](../resources/js/pages/organization/assignments/History.tsx) aplica el destino de alta y el puesto al regresar. Se verifica el diálogo abierto. El selector de empleados se cierra tras la visita exitosa. |
| En Empresas abrir los puestos de SERVIMOTOS y luego los de MOTOCAR con el listado ya abierto. Repetir con Ver personal | El filtro conservaba la primera empresa | [Puestos](../resources/js/pages/organization/positions/Index.tsx) y [Asignaciones](../resources/js/pages/organization/assignments/Index.tsx) reinicializan el listado según el destino. En ambas pruebas el selector indica MOTOCAR. |
| Abrir una ficha de puesto, abrir Empleados y cerrar la pestaña activa | Se volvía al puesto pero Empleados seguía en la barra | [useTabs](../resources/js/components/Panel/useTabs.ts) incluye `detail.id` al reconocer el destino. La prueba simula la respuesta satisfactoria de Inertia y confirma que se retira la pestaña cerrada. |

[Workspace](../resources/js/components/Panel/Workspace.tsx) conserva las páginas abiertas y comunica cuál está activa. [usePanelEntry](../resources/js/components/Panel/usePanelEntry.ts) renueva la clave al cambiar de destino o reactivar un enlace explícito. Una actualización de datos en la misma vista activa con el mismo destino conserva la clave.

### Pantallas y controles

| Pantalla o grupo | Qué se revisó | Observación |
| --- | --- | --- |
| Panel de Organización y Organigrama | Tarjetas, totales y destino de enlaces | Organigrama queda sin enlace por decisión de producto. La ruta directa sigue autenticada y disponible. |
| Empresas | Alta, edición, columnas, puestos y personal | [Dos indicadores](../resources/js/pages/organization/companies/Index.tsx) muestran cero fijo para marcas relacionadas y empleados asignados. Las cifras de puestos y ocupación de cada fila sí proceden del servidor. |
| Marcas | Buscar, limpiar, seleccionar estado y crear | Nueva marca permanece en la barra de la tabla. La cabecera es el patrón predominante en los otros catálogos. |
| Sedes y ficha | Listado, General, Configuración y Personal | Empresas y Sedes carecen de buscador y filtro de estado en sus listados. Personal distingue base, cobertura y vacantes. |
| Áreas y departamentos, Cargos | Catálogos, área seleccionada, buscadores y estado | La búsqueda de Áreas normaliza tildes. Cargos convierte a mayúsculas y conserva las tildes. |
| Puestos y ficha | Vacantes, ocupantes, filtros, General, Ocupación, Jerarquía e Historial | La prueba cambia a Vacante y comprueba tanto la inclusión como la exclusión de filas. |
| Empleados y Asignaciones | Foto o icono, documento, listado compartido, filtros, perfil, movimientos y accesos | Se ejercitaron búsqueda por documento, búsqueda sin tilde en Asignaciones, sede y ausencia de asignación. Acceso al sistema es una vista previa intencional. |

La prueba React monta los componentes con datos ficticios, abre las cuatro secciones del puesto y las cuatro del perfil, y verifica búsquedas positivas y sin resultados en Marcas y Cargos. Se complementó con revisión de código y pruebas HTTP autenticadas. Las capturas de Chrome corresponden al contenido de cada página sin la barra lateral, sin datos privados y sin una sesión real de Inertia. Queda pendiente el recorrido completo en navegador con todos los envíos y redirecciones.

**Anchos de contenido.** Se midieron diferencias entre ancho de desplazamiento y ancho visible en Chrome, reservando 20 px de relleno por lado dentro de cada muestra. Se separó el desplazamiento interno normal de las tablas del desborde de la página.

| Ancho | Resultado en las muestras |
| --- | --- |
| 1366 y 1024 px | Sin desborde exterior ni textos excedidos en los títulos, indicadores o botones medidos. |
| 768 px | Algunas etiquetas de Empresas y Personal superan su espacio. |
| 390 px | Exceso horizontal en Panel y Empresas de 65 px, Personal de 69 px y Áreas de 8 px. También hay etiquetas ajustadas en Marcas, Sedes y Cargos. |

Revisar las cuatro columnas fijas del panel, la distribución de `SummaryCards` en Personal y el ancho mínimo de los modales. Probar textos largos, teclado y zoom con el panel completo.

## Integridad y dependencias

PostgreSQL registró **18 claves primarias, 45 claves foráneas, 7 de ellas compuestas, 9 restricciones UNIQUE, 9 CHECK y 7 de exclusión**. Ninguna de las restricciones consultadas en `pg_constraint` quedó sin validar. El conteo incluye referencias a `users`, que pertenece a la aplicación global. Los índices únicos independientes quedan fuera del conteo de UNIQUE.

| Tabla | FK | Referencias |
| --- | ---: | --- |
| empresas | 0 | Catálogo raíz |
| marcas | 0 | Catálogo raíz |
| sedes | 1 | Empresa |
| areas | 0 | Catálogo raíz |
| departamentos | 1 | Área |
| sede_area | 2 | Sede y área |
| sede_marca | 2 | Sede y marca |
| cargos | 2 | Área y departamento compatible |
| puestos | 5 | Empresa, sede, pareja sede y empresa, cargo y puesto superior |
| puesto_empresa | 2 | Puesto y empresa cubierta |
| puesto_sede | 3 | Sede, pareja sede y empresa, y cobertura en puesto_empresa |
| puesto_eventos | 2 | Puesto y usuario |
| empleados | 1 | Usuario |
| vinculaciones_laborales | 4 | Empleado, empresa y dos referencias de usuario |
| asignaciones | 6 | Empleado, vinculación, puesto, usuario y dos referencias a asignaciones |
| ausencias | 3 | Empleado y dos referencias de usuario |
| apoyos_temporales | 6 | Empleado, asignación, sede de origen, sede de destino y dos referencias de usuario |
| encargos_temporales | 5 | Empleado, asignación, puesto de destino y dos referencias de usuario |

En la muestra local de 4 empleados, 5 puestos y 2 asignaciones se obtuvieron cero incidencias en los siguientes controles.

- Recorrido recursivo de superiores con detección de ciclos.
- Igualdad entre la unión de días con asignación activa y la de días con principal por empleado.
- Asignación completa dentro de la vinculación, incluyendo el último día trabajado y excluyendo la fecha de retiro.
- Solapes por empleado entre ausencias, apoyos y encargos activos, permitiendo que un intervalo empiece cuando termina el anterior.
- Asignaciones actuales con empleado, puesto, cargo o área inactivos.

El tamaño de esta muestra limita las conclusiones. Las claves foráneas comprueban existencia y compatibilidad de claves. La vigencia y el estado activo requieren controles adicionales en los servicios.

### Desactivaciones

[TestDeactivationWithOccupiedPosition](../tests/feature/organization/assignments/audit_test.go) crea una persona vinculada con una plaza ocupada. Envía cada edición por HTTP y verifica los estados en PostgreSQL. Reactiva cada catálogo antes del siguiente intento.

| Desactivación | Resultado observado |
| --- | --- |
| Empleado con vinculación abierta | Error de validación en `active`. El empleado sigue activo. |
| Puesto ocupado | Error de validación en `active`. El puesto sigue activo. |
| Empresa, sede, área, departamento o cargo | Se guardan los cinco cambios de forma independiente. En cada caso el puesto sigue activo y el listado mantiene una asignación vigente. |

Esta prueba caracteriza el comportamiento actual. Para conservar el historial conviene distinguir una referencia histórica de una ocupación vigente o una reserva futura. Definir si se bloquea la baja o se advierte mostrando el impacto. No realizar cierres laborales en cascada sin una decisión explícita.

### Fecha efectiva al editar la temporalidad

**Prioridad alta.** [AssignmentDialog](../resources/js/pages/organization/assignments/AssignmentDialog.tsx) permite seleccionar una fecha efectiva al cambiar la temporalidad. [Change.edit](../modules/organization/services/assignments/changes.go) divide el periodo únicamente si comenzó antes de hoy. En los demás casos actualiza todo el periodo.

El 22 de diciembre de 2026 se solicitó pasar a temporal el día 26 con fin el 1 de enero. La prueba usa fechas relativas al día de Bogotá.

| Inicio de la asignación | Inicio temporal solicitado | Inicio temporal guardado |
| --- | --- | --- |
| 21 de diciembre | 26 de diciembre | 26 de diciembre |
| 22 de diciembre | 26 de diciembre | 22 de diciembre |
| 24 de diciembre | 26 de diciembre | 24 de diciembre |

La prueba `TestTemporaryChangeEffectiveDateAudit` reproduce estos resultados. Al corregirlo, exigir que los tres casos respeten el día solicitado o impedir seleccionar una fecha que se vaya a ignorar. Mantener el periodo inicial hasta la víspera si se permite el cambio futuro.

## Concurrencia y rendimiento

[Change.Apply](../modules/organization/services/assignments/write.go) y [el guardado de puestos](../modules/organization/services/positions/save.go) comparten `pg_advisory_xact_lock(74320117)`. La prueba de contención verificó dos identificadores de sesión diferentes en la misma copia de pruebas.

1. Una sesión registró una vinculación dentro de una transacción sin confirmar.
2. La otra intentó, en ensayos separados, vincular, asignar y registrar una ausencia. Las tres operaciones alcanzaron el límite local de 200 ms esperando el bloqueo, con SQLSTATE `55P03`.
3. Tras revertir cada ensayo quedaron cero vinculaciones. Una nueva alta posterior creó una sola fila.

Esto demuestra exclusión durante la transacción. El ensayo no enfrenta dos confirmaciones simultáneas sobre una plaza libre. El bloqueo compartido también puede hacer esperar a empleados distintos. Medir tiempos de espera bajo carga antes de cambiar su alcance y revisar la coordinación de desactivaciones de catálogos con altas simultáneas.

### Lecturas

[TestOrganizationReadVolume](../tests/feature/organization/assignments/audit_test.go) usa puestos de grupo ocupados, una empresa y un cargo. Se midió el GET inicial autenticado del cliente Go, con una petición de calentamiento y la mediana de cinco por combinación. Los bytes corresponden al cuerpo HTML sin comprimir. No incluyen recursos externos, red ni renderizado del navegador.

| Pantalla | 50 personas, bytes | Mediana | 500 personas, bytes | Mediana |
| --- | ---: | ---: | ---: | ---: |
| Empleados | 22 319 | 5,97 ms | 206 476 | 12,14 ms |
| Asignaciones | 22 338 | 6,10 ms | 206 495 | 12,53 ms |
| Puestos | 26 870 | 6,61 ms | 252 378 | 14,51 ms |
| Ficha de puesto | 33 952 | 10,33 ms | 321 874 | 19,25 ms |

Son referencias locales, sin umbral de aceptación. El tamaño de las respuestas creció aproximadamente en proporción al volumen. La revisión de código indica las siguientes oportunidades.

- [Ficha de puesto](../modules/organization/handlers/positions/show.go) carga catálogo y reservas, árbol, listado de empleados, ocupaciones y eventos para consultar una sola plaza. Priorizar la carga de datos por sección.
- [Ficha de sede](../modules/organization/handlers/branches/show.go) calcula Personal también al abrir General o Configuración. Medir el ahorro de consultarlo solo cuando se necesite.
- Los listados revisados cargan colecciones en conjunto y filtran en React. No se observó una consulta individual por cada fila en los recorridos principales. Evaluar paginación en servidor manteniendo los totales globales y el alcance de las asignaciones secundarias.
- [ScopeFilters](../resources/js/pages/organization/assignments/ScopeFilters.tsx) compara etiquetas y recorre catálogos al filtrar. Nombres repetidos entre empresas o áreas pueden mezclar resultados. Probar homónimos y emplear identificadores estables. En jerarquía, indexar los hijos por superior si aumenta el número de plazas.

### Reutilización

Conservar `EmployeeRoster`, `DetailSections`, `SummaryCards`, `TableContainer`, `StatusBadge` y `useScope`. Los listados de Puestos, Empleados y Asignaciones repiten estilos y controles de búsqueda con distinto tratamiento de tildes. Unificar el criterio con pruebas por nombre, documento y acentos.

En Go, comparar las expresiones de vigencia de Empleados, Personal de sede, Empresas y Puestos antes de extraer una consulta compartida. Verificar la medianoche en Bogotá, el fin inclusivo y las reservas futuras. Los periodos laborales por día y los movimientos por hora tienen límites distintos.

## Repetición y límites

Ejecutar desde la raíz en Debian con PostgreSQL de desarrollo disponible y el aislamiento habitual de [tests.New](../tests/tests.go). No se requieren nuevas migraciones.

```sh
go test -p 1 -count=1 ./...
go vet -p 1 ./...
go test -count=1 -v ./tests/feature/organization/assignments -run 'Test(AssignmentLockAcrossConnections|DeactivationWithOccupiedPosition|TemporaryChangeEffectiveDateAudit|OrganizationReadVolume)'
npm run test:frontend -- --maxWorkers=2
npm run types:check
npm run build
npm run check
```

Pasaron Go, vet, 37 pruebas de frontend en 16 archivos, tipos y compilación. El chequeo de los ocho archivos TypeScript modificados pasó. El chequeo global reportó formato pendiente en 13 archivos previos de Compose, componentes, Áreas, Sedes, optimización de imágenes y pruebas. Se mantuvieron sin reformatear.

Para generar la muestra visual, después de compilar, indicar una carpeta temporal existente en `GP_AUDIT_DIR` y ejecutar `node_modules/.bin/vp test run tests/frontend/organization/Audit.test.tsx`. Se escribe `views.html` con HTML sintético y el CSS compilado. Sin esa variable no se generan archivos.

## Pendientes de cierre

- [ ] **Alta.** Alinear la fecha efectiva del formulario y el servicio. Actualizar las expectativas de caracterización al corregirlo.
- [ ] **Alta antes de ampliar usuarios.** Las [rutas](../modules/organization/routes/web.go) requieren autenticación general. Delimitar lectura de datos personales y motivos de ausencia, escritura laboral y alcance por empresa y sede. La baja laboral y la cuenta son independientes. El diseño de acceso se mantiene aplazado.
- [ ] **Alta.** Resolver el criterio de desactivación con ocupaciones actuales y futuras. Probar también una alta concurrente con la baja.
- [ ] **Media.** Sustituir los ceros fijos de Empresas tras definir si los totales cuentan personas únicas y marcas distintas o relaciones por cobertura.
- [ ] **Media.** Corregir desbordamientos, probar homónimos, unificar búsqueda y revisar la posición del botón de Marcas.
- [ ] **Verificación.** Recorrer en navegador autenticado alta, edición, regreso, cierre, atrás y adelante. En dos sesiones competir por la misma plaza y comprobar un único resultado persistido.
- [ ] **Mantenimiento.** Revisar el volumen enviado por las fichas, la duplicación de consultas y los 13 archivos pendientes de formato en un cambio separado.
