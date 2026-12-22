# Arquitectura y convenciones

[Índice por tarea](README.md) · [Backend](backend.md) · [Frontend](frontend.md)

GPerdomo es un monolito modular. Un proceso Laravel Go atiende las rutas web, usa PostgreSQL y entrega páginas React con Inertia. Organización es el módulo de referencia. Empresas, Marcas y Sedes son recursos del mismo módulo. El frontend está orientado al escritorio.

## Recorrido de una solicitud

```text
main.go → bootstrap.Options() → Packages → organization.Register()
                                          ├─ app.Web(routes.Web)
                                          └─ app.Migrations(migrations.All...)

GET /organizacion/marcas
  → sesión y autenticación → brands.Index → consulta de Brand
  → inertia.Render("organization/brands/Index", props)
  → AppLayout → Workspace → ErrorBoundary → Index.tsx → BrandDialog

PUT /organizacion/marcas/{brand}
  → brands.Update → modelo de la URL → Save.Validate
  → servicio Update → files.SavePrivate → model.Update
  → redirección al listado → props actualizadas → cierre del modal
```

En creación, `Store` recibe un POST y llama a `Create`. En un error de validación, el formulario recibe errores por campo. En una lectura simple, el handler puede consultar el modelo directamente. El ejemplo completo está en [backend](backend.md).

## Qué pertenece a cada nivel

| Nivel | Responsabilidad y archivo de entrada |
| --- | --- |
| Aplicación | [main.go](../main.go) arranca [bootstrap.Options](../bootstrap/app.go). Allí se conectan paquetes, middleware, Inertia, driver PostgreSQL, migraciones globales, seeders y servicios. |
| Web global | [routes/web.go](../routes/web.go) agrupa acceso, dashboard y perfil. [API](../routes/api.go) contiene la consulta de versión. [Canales](../routes/channels.go) se registran por separado. El endpoint de salud es `/up`. |
| Módulo | [organization.go](../modules/organization/organization.go) registra las rutas y migraciones propias. Cada módulo decide qué recursos contiene. |
| Recurso | Un paquete de handlers, un request cuando recibe datos, un modelo cuando hay persistencia y servicios para operaciones de negocio. El catálogo de Marcas sirve de ejemplo. |
| Compartido | [services/services.go](../services/services.go) construye los servicios de aplicación. [services/files](../services/files/private.go) contiene funciones reutilizables que se importan directamente. |
| Presentación | [resources/views/app.html](../resources/views/app.html) es la plantilla raíz. [resources/js/app.tsx](../resources/js/app.tsx) inicia Inertia. Los módulos tienen páginas bajo [pages](../resources/js/pages/). |
| Pruebas | [tests.New](../tests/tests.go) prepara una aplicación de prueba. [tests/feature](../tests/feature/) reproduce la división por recurso. [tests/frontend](../tests/frontend/) cubre componentes y flujos de React. |

Otros puntos de extensión ya registrados en bootstrap son [comandos](../commands/commands.go), [tareas programadas](../commands/schedule.go), [listeners](../listeners/listeners.go) y [jobs](../jobs/jobs.go). Antes de incorporar una tarea asíncrona consulta la guía de colas del repositorio.

## Convenciones que seguimos

Consulta [Convenciones](convenciones.md) para nombres, compatibilidad con la base de datos y criterios compartidos de implementación y pruebas.

## Cómo decidir dónde colocar código

- Si cambia el significado de un dato o una regla empresarial, empieza por el recurso en Go. Si cambia solo su apariencia, empieza por React o CSS.
- Si una regla de entrada se aplica a varios recursos del módulo, compártela en `modules/<module>/requests`. Si el comportamiento se repite entre módulos y desconoce el dominio, considera una función común en `services`.
- Un componente compartido controla presentación e interacción común. La página selecciona las columnas, filtros y acciones. El diálogo conoce los campos y la solicitud.
- Conserva los handlers pequeños. Extrae una operación cuando coordine varias escrituras o archivos. Evita crear capas vacías para una consulta sencilla.

## Alcance actual

| Área | Implementado | Pendiente o de ejemplo |
| --- | --- | --- |
| Organización | Totales de Empresas, Marcas, Sedes y Empleados en PostgreSQL | Organigrama conserva su ruta autenticada y su tarjeta sin enlace. |
| Empresas | Listado, creación, edición, estado, logo y número de sedes | El listado se muestra sin búsqueda ni filtro de estado. Los indicadores de marcas y empleados muestran cero fijo. La tabla consulta puestos y ocupación por cobertura. |
| Áreas | Catálogo global, búsqueda local, creación, edición y estado | La asociación con cada sede se configura en su ficha. |
| Departamentos | Creación, edición y estado dentro del área seleccionada | El nombre es único por área. La edición conserva el área original. |
| Marcas | Listado, creación, edición, estado, logo y filtros locales | El filtrado trabaja sobre el listado completo. |
| Sedes | [Listado, creación y edición](../resources/js/pages/organization/branches/Index.tsx), ubicación y foto privada | [Ficha General](../resources/js/pages/organization/branches/Show.tsx) disponible. Configuración administra `sede_area` y `sede_marca`. Personal muestra plazas, ocupación, cobertura y apoyos. |
| Cargos y puestos | Catálogo, plazas, jerarquía, cobertura, reservas y ficha por puesto | Revisar desactivación de catálogos con ocupación vigente. |
| Empleados y asignaciones | Perfil, vinculación, periodos y movimientos | Acceso al sistema es una vista previa. Ver [hallazgos de la auditoría](auditoria-organizacion.md). |
| Organización en conjunto | Lectura y escritura autenticadas | Sin paginación de servidor ni permisos diferenciados por rol. |
| Panel | Restaura las pestañas y conserva páginas montadas al cambiar de pestaña | La protección de borradores depende de cada formulario. El cierre de los modales actuales puede descartar cambios. |

Estos límites describen el código revisado. Al implementar una de estas capacidades actualiza la tabla y sus pruebas.


## Ubicaciones y fotos de sedes

[LocationSelect](../resources/js/components/Forms/LocationSelect.tsx) recibe `department`, `city`, `errors` y `onChange`. El diálogo carga el [catálogo colombiano](../resources/data/colombia.json) bajo demanda. Para actualizarlo usa [DIVIPOLA del portal de datos abiertos](https://www.datos.gov.co/resource/gdxc-w37w.json?%24limit=2000), agrupa `nom_mpio` por `dpto` y ordena los nombres. Go incorpora ese mismo JSON al compilar. Reconstruye ambos al cambiar el catálogo.

El [request de sedes](../modules/organization/requests/branches/save.go) convierte nombre y dirección a mayúsculas y revisa la foto opcional. El handler verifica la pareja departamento y ciudad. El [servicio](../modules/organization/services/branches/create.go) guarda la imagen en el disco privado local bajo `organizacion/sedes/fotos`. El navegador acepta JPG, PNG o WebP de cualquier proporción hasta 5 MB y 40 megapíxeles. [Optimiza la foto](acceso-y-archivos.md#foto-de-sede) a WebP de hasta 2 MB y 1920 px en el lado más largo. Al guardar, Go exige que la nueva foto optimizada tenga proporción horizontal 16:9. La ruta interna se omite en las respuestas.
