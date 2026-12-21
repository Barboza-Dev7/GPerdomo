# Arquitectura y convenciones

[Índice por tarea](README.md) · [Backend](backend.md) · [Frontend](frontend.md)

GPerdomo es un monolito modular. Un proceso Laravel Go atiende las rutas web, usa PostgreSQL y entrega páginas React con Inertia. Organización es el módulo de referencia. Empresas y Marcas son recursos del mismo módulo. El frontend está orientado al escritorio.

## Recorrido de una solicitud

```text
main.go → bootstrap.Options() → Packages → organization.Register()
                                          ├─ app.Web(routes.Web)
                                          └─ app.Migrations(migrations.All...)

GET /organizacion/marcas
  → sesión y autenticación → brands.Index → consulta de Brand
  → inertia.Render("organization/brands/Index", props)
  → AppLayout → Workspace → Index.tsx → BrandDialog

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
| Pruebas | [tests.New](../tests/tests.go) prepara una aplicación de prueba. [tests/feature](../tests/feature/) reproduce la división por recurso. |

Otros puntos de extensión ya registrados en bootstrap son [comandos](../commands/commands.go), [tareas programadas](../commands/schedule.go), [listeners](../listeners/listeners.go) y [jobs](../jobs/jobs.go). Antes de incorporar una tarea asíncrona consulta la guía de colas del repositorio.

## Convenciones que seguimos

| Elemento | Convención | Ejemplo |
| --- | --- | --- |
| Módulo | Inglés, minúsculas, carpeta y paquete con el mismo nombre | `organization` |
| Recurso | Inglés, plural en rutas internas del código, carpetas y colecciones | `companies`, `brands` |
| Modelo | Inglés, singular, PascalCase | `Company`, `Brand` |
| Handlers del módulo | Archivo por acción, función Go pública | `index.go → Index`, `store.go → Store`, `update.go → Update` |
| Requests | `Save` compartido si las reglas coinciden. Separar cuando la entrada o las reglas diverjan | `requests/brands/save.go` |
| Servicios | Verbo en inglés, operación acotada | `services/brands/create.go → Create` |
| Ruta nombrada | Módulo, recurso y acción separados por punto | `organization.companies.update` |
| Página | Clave exacta de Inertia y de la pestaña, con `Index` en mayúscula inicial | `organization/companies/Index` |
| React | Componentes PascalCase, variables camelCase, hooks con prefijo `use` | `CompanyDialog`, `openDialog`, `useTabs` |
| Datos | Los campos de formulario y fila usan las claves del contrato. Las props del panel usan camelCase | `legal_name`, `logo_url`, `totalCompanies` |
| Pantalla | Etiquetas, mensajes y URL de navegación en español | `Editar empresa`, `/organizacion/empresas` |
| Pruebas | Archivos `*_test.go` por comportamiento, pruebas `Test…` | `tests/feature/organization/brands/update_test.go` |

**Compatibilidad.** Las tablas, columnas, carpetas de almacenamiento y nombres de migraciones ya registrados conservan sus identificadores históricos en español. No deduzcas el nombre físico a partir del tipo Go. Revisa `TableName()`, los tags `db` y el registro de migraciones. Los identificadores antiguos de pestañas están en `previousKeys`.

## Cómo decidir dónde colocar código

- Si cambia el significado de un dato o una regla empresarial, empieza por el recurso en Go. Si cambia solo su apariencia, empieza por React o CSS.
- Si una regla de entrada se aplica a varios recursos del módulo, compártela en `modules/<module>/requests`. Si el comportamiento se repite entre módulos y desconoce el dominio, considera una función común en `services`.
- Un componente compartido controla presentación e interacción común. La página selecciona las columnas, filtros y acciones. El diálogo conoce los campos y la solicitud.
- Conserva los handlers pequeños. Extrae una operación cuando coordine varias escrituras o archivos. Evita crear capas vacías para una consulta sencilla.

## Alcance actual

| Área | Implementado | Pendiente o de ejemplo |
| --- | --- | --- |
| Organización | Totales de Empresas y Marcas en PostgreSQL | Sedes y Empleados tienen cantidades fijas. Hay tarjetas de recursos aún sin ruta. |
| Empresas | Listado, creación, edición, estado y logo | Búsqueda, filtro, exportación y estructura están deshabilitados. Los indicadores de relaciones y puestos son provisionales. |
| Marcas | Listado, creación, edición, estado, logo y filtros locales | El filtrado trabaja sobre el listado completo. |
| Ambos recursos | Lectura y escritura autenticadas | Sin eliminación definitiva, paginación de servidor ni permisos diferenciados por rol. |
| Panel | Restaura las pestañas y conserva páginas montadas al cambiar de pestaña | La protección de borradores depende de cada formulario. El cierre de los modales actuales puede descartar cambios. |

Estos límites describen el código revisado. Al implementar una de estas capacidades actualiza la tabla y sus pruebas.
