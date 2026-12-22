# Backend · Laravel Go y PostgreSQL

[Índice](README.md) · [Recetas](recetas.md) · [Archivos privados](acceso-y-archivos.md)

## Mapa HTTP de Organización

Todas las rutas se definen en [routes/web.go del módulo](../modules/organization/routes/web.go) dentro de `auth.Authenticate{}`. El nombre de ruta sirve para generar redirecciones y pruebas. La clave de Inertia identifica un componente React.

| Método y URL | Nombre de ruta | Handler |
| --- | --- | --- |
| GET `/organizacion` | `organization.index` | `organization.Index` |
| GET `/organizacion/cargos` | `organization.jobtitles.index` | `jobtitles.Index` |
| GET `/organizacion/puestos/{position}` | `organization.positions.show` | `positions.Show` |
| GET `/organizacion/puestos` | `organization.positions.index` | `positions.Index` |
| GET `/organizacion/empleados` | `organization.employees.index` | `employees.Index` |
| GET `/organizacion/organigrama` | `organization.chart.index` | `chart.Index` |
| POST y PUT bajo `/organizacion/empleados/{employee}` | [Operaciones laborales](asignaciones.md#6-pantallas-y-rutas) | `employeeassignments.Store` |
| GET `/organizacion/asignaciones` | `organization.assignments.index` | `assignments.Index` |
| GET `/organizacion/empleados/{employee}/asignaciones` | `organization.employees.assignments.index` | `employeeassignments.Index` |
| POST `/organizacion/empleados` | `organization.employees.store` | `employees.Store` |
| GET `/organizacion/empleados/{employee}/editar` | `organization.employees.edit` | `employees.Edit` |
| PUT `/organizacion/empleados/{employee}` | `organization.employees.update` | `employees.Update` |
| GET `/organizacion/empleados/{employee}/foto` | `organization.employees.photo` | `employeephotos.Show` |
| POST `/organizacion/puestos` | `organization.positions.store` | `positions.Store` |
| PUT `/organizacion/puestos/{position}` | `organization.positions.update` | `positions.Update` |
| POST `/organizacion/cargos` | `organization.jobtitles.store` | `jobtitles.Store` |
| PUT `/organizacion/cargos/{job_title}` | `organization.jobtitles.update` | `jobtitles.Update` |
| GET `/organizacion/areas-y-departamentos` | `organization.areas.index` | `areas.Index` |
| POST `/organizacion/areas` | `organization.areas.store` | `areas.Store` |
| PUT `/organizacion/areas/{area}` | `organization.areas.update` | `areas.Update` |
| POST `/organizacion/areas/{area}/departamentos` | `organization.departments.store` | `departments.Store` |
| PUT `/organizacion/areas/{area}/departamentos/{department}` | `organization.departments.update` | `departments.Update` |
| GET `/organizacion/empresas` | `organization.companies.index` | `companies.Index` |
| POST `/organizacion/empresas` | `organization.companies.store` | `companies.Store` |
| PUT `/organizacion/empresas/{company}` | `organization.companies.update` | `companies.Update` |
| GET `/organizacion/empresas/{company}/logo` | `organization.companies.logo` | `logos.ShowCompany` |
| GET `/organizacion/marcas` | `organization.brands.index` | `brands.Index` |
| POST `/organizacion/marcas` | `organization.brands.store` | `brands.Store` |
| PUT `/organizacion/marcas/{brand}` | `organization.brands.update` | `brands.Update` |
| GET `/organizacion/marcas/{brand}/logo` | `organization.brands.logo` | `logos.ShowBrand` |
| GET `/organizacion/sedes` | `organization.branches.index` | `branches.Index` |
| POST `/organizacion/sedes` | `organization.branches.store` | `branches.Store` |
| GET `/organizacion/sedes/{branch}` | `organization.branches.show` | `branches.Show` |
| PUT `/organizacion/sedes/{branch}` | `organization.branches.update` | `branches.Update` |
| GET `/organizacion/sedes/{branch}/configuracion` | `organization.branchsettings.show` | `branchsettings.Show` |
| PATCH `/organizacion/sedes/{branch}/configuracion` | `organization.branchsettings.update` | `branchsettings.Update` |
| GET `/organizacion/sedes/{branch}/foto` | `organization.branches.photo` | `photos.Show` |

Las pantallas de alta y edición usan un modal sobre el listado. La fila contiene los datos editables. No se necesita una ruta GET adicional para abrir estos dos formularios.

## Contrato con React

[Áreas](../modules/organization/handlers/areas/index.go) entrega `areas` ordenadas por nombre, con `id`, `name`, `description` (texto o null) y `active`, además de `departments`. El [formulario](../modules/organization/requests/areas/save.go) exige nombre de hasta 100 caracteres y estado booleano. Normaliza espacios y mayúsculas. La descripción opcional empieza con mayúscula y termina en un punto. La [migración](../modules/organization/database/migrations/2026_12_22_090000_create_areas_table.go) usa `activo` y un índice único en `lower(nombre)`. Si hay duplicados, el formulario recibe un error en `name`.

| Concepto | Prop o campo JSON | Go | PostgreSQL |
| --- | --- | --- | --- |
| Identificador | `id` | `ID` | `id` |
| Razón social | `legal_name` | `Company.LegalName` | `empresas.razon_social`, 200 caracteres |
| Nombre comercial | `trade_name` | `Company.TradeName` | `empresas.nombre_comercial`, 150, admite NULL |
| NIT | `nit` | `Company.NIT` | `empresas.nit`, texto de hasta 20, único |
| Sedes por empresa | `branch_count` | Entero calculado en el [listado de Empresas](../modules/organization/handlers/companies/index.go) | Conteo por `sedes.empresa_id`, incluidas las inactivas. Vale 0 si la empresa no tiene sedes. |
| Nombre de marca | `name` | `Brand.Name` | `marcas.nombre`, hasta 100 |
| Descripción | `description` | `Brand.Description` | `marcas.descripcion`, texto opcional |
| Estado | `active` | `Active` | `activa`, verdadero por defecto |
| Archivo entrante | `logo` | `Save.Logo` de tipo `*web.Upload` | `logo` guarda solo una ruta relativa opcional |
| Quitar archivo | `remove_logo` | `Save.RemoveLogo` | Instrucción de edición, sin columna |
| Imagen para lectura | `logo_url` | Prop generada en el handler | URL autenticada, sin columna |
| Empresa de la sede | `company_id` | `Branch.CompanyID` | `sedes.empresa_id`, referencia a `empresas.id` |
| Nombre y dirección | `name`, `address` | `Branch.Name`, `Branch.Address` | `sedes.nombre` (150), `sedes.direccion` (255) |
| Ubicación | `department`, `city` | `Branch.Department`, `Branch.City` | `sedes.departamento`, `sedes.ciudad` (100 cada una) |
| Teléfono | `phone` | `Branch.Phone` | `sedes.telefono`, texto opcional de hasta 30 caracteres |
| Foto de sede | `photo` | `Save.Photo` recibe el archivo, `Branch.Photo` guarda la ruta | `sedes.foto`, admite NULL |
| Quitar foto | `remove_photo` | `Save.RemovePhoto` | Instrucción de edición, sin columna |
| Vista previa de la foto | `photo_url` | `branchRow.PhotoURL` | URL autenticada opcional, sin columna |

Los tres modelos tienen `created_at` y `updated_at`. `*string` permite representar NULL. `Active` usa un puntero y el tag `db:"activa,default"` para distinguir la omisión de un `false` explícito. Los servicios de actualización conservan el estado si el puntero es nulo.

Los [modelos](../modules/organization/models/) definen `TableName()` y tags de columna. Los nombres de `db.Values`, `OrderBy` y las aserciones de base de datos corresponden a las **columnas físicas**. Los campos de `useForm` y los mensajes por campo corresponden al **JSON**. Conserva el NIT como texto para no perder ceros iniciales.

Cada área incluye sus departamentos ordenados por nombre mediante `WithWhere`. Cada departamento tiene `id`, `area_id`, `name`, `description` y `active`. Si no hay departamentos se entrega `[]`. El [formulario](../modules/organization/requests/departments/save.go) aplica las mismas reglas de formato que Áreas. El área se obtiene de la URL. La [edición](../modules/organization/handlers/departments/update.go) busca el departamento dentro del área y devuelve 404 si no pertenece a ella. La [migración](../modules/organization/database/migrations/2026_12_22_103000_create_departamentos_table.go) restringe el borrado del área y garantiza la unicidad de `(area_id, lower(nombre))`.

## Cómo se hace una lectura

1. [Index de Empresas](../modules/organization/handlers/companies/index.go) ordena por `razon_social`. [Index de Marcas](../modules/organization/handlers/brands/index.go) ordena por `nombre`.
2. Ambos construyen una lista explícita de props. Al inicializarla vacía, React recibe `[]` cuando todavía no hay registros. Incluye solo los campos que necesita la vista.
3. Si hay logo, genera `logo_url`. Si existe fecha de actualización, se añade una versión a la URL para renovar la imagen.
4. `inertia.Render` envía `companies` o `brands` a su `Index.tsx`. El [panel de Organización](../modules/organization/handlers/organization/index.go) consulta por separado `totalCompanies`, `totalBrands` y `totalBranches`. Estos totales incluyen registros inactivos.

### Sedes y empresas

La [ficha de sede](../modules/organization/handlers/branches/show.go) entrega `branch`, la fecha de registro `createdAt`, la empresa `company` con razón social, nombre comercial, NIT y URL opcional de logo, además de las opciones `companies` del formulario. Las rutas internas de archivos privados no se exponen. El PUT con `return_to_detail: true` vuelve a la ficha de la misma sede. En el listado vuelve al índice.

El [listado de Sedes](../modules/organization/handlers/branches/index.go) entrega dos arreglos. `branches` contiene las filas ordenadas por nombre. `companies` contiene las opciones `{ id, name }` de todas las empresas. El nombre comercial tiene prioridad y, si es nulo, se usa la razón social. Con cero registros el contrato sigue siendo `[]` para cada colección vacía.

La [migración](../modules/organization/database/migrations/2026_12_21_235500_create_branches_table.go) indexa `empresa_id` y restringe la eliminación de una empresa con sedes. El [listado de Empresas](../modules/organization/handlers/companies/index.go) agrupa las sedes por empresa en `branch_count`, incluidas las inactivas. Al cambiar de empresa, comprueba los dos conteos al volver a consultar la vista.

## Cómo se hace una escritura

Sigue [Store](../modules/organization/handlers/companies/store.go), [Update](../modules/organization/handlers/companies/update.go), [Save](../modules/organization/requests/companies/save.go) y [los servicios](../modules/organization/services/companies/) en ese orden.

1. En edición recupera el modelo mediante `model.FromRoute[models.Company](r)`. El parámetro `{company}` corresponde al modelo. Propaga el error con `web.Fail(err)`.
2. Declara `var form requests.Save` y ejecuta `form.Validate`. El request usa `r.ValidateInto` sobre una estructura de entrada propia y reglas por campo. El ID procede de la URL.
3. Invoca `Create` o `Update` con el contexto y los datos validados. El servicio selecciona explícitamente los campos que persiste. Para archivos, sigue [SavePrivate](acceso-y-archivos.md).
4. En Empresas y Marcas, `saveResponse` traduce la violación de unicidad al campo correspondiente mediante `web.Invalid`. Otros errores pasan a `web.Fail`. En éxito, `web.RedirectRoute` vuelve al listado.
5. React conserva el modal cuando hay errores de validación y lo cierra en `onSuccess`. Evita cerrar el modal antes de recibir la respuesta.

### Crear y editar una sede

1. [Store](../modules/organization/handlers/branches/store.go) y [Update](../modules/organization/handlers/branches/update.go) comparten `validate`. En edición, `model.FromRoute[models.Branch]` obtiene la sede por `{branch}`. Una sede inexistente devuelve 404.
2. [Save.Validate](../modules/organization/requests/branches/save.go) comprueba que la empresa exista, exige nombre, dirección, departamento y ciudad, y convierte nombre y dirección a mayúsculas. [HasCity](../resources/data/locations.go) verifica los nombres exactos del catálogo. Una pareja inválida devuelve un error en `city`.
3. Si se adjunta una foto, el [handler](../modules/organization/handlers/branches/store.go) llama a `PhotoError()` tras verificar la ubicación. Si el WebP es inválido, supera las dimensiones permitidas o incumple la proporción 16:9, devuelve un error en `photo` antes de guardar.
4. [Create](../modules/organization/services/branches/create.go) o [Update](../modules/organization/services/branches/update.go) persisten el registro y coordinan la [foto privada](acceso-y-archivos.md#foto-de-sede). La edición admite PUT JSON o multipart si se adjunta una foto. Al terminar se vuelve a `organization.branches.index` o a `organization.branches.show` si se editó desde la ficha.

### Formato al crear y editar

Los diálogos y los requests convierten a mayúsculas la razón social, el nombre comercial y el nombre de marca. En la descripción de marca se convierte únicamente la primera letra a mayúscula y se conserva la escritura del resto. Se añade un único punto final al salir del campo y al guardar. Una descripción vacía sigue siendo opcional. Los registros anteriores adoptan el formato al volver a guardarlos.

### Dos casos distintos de unicidad

- **Empresas.** `Save.Validate(r, nil)` al crear y `Save.Validate(r, &company)` al editar. La regla `model.Unique` excluye el registro actual. PostgreSQL mantiene la restricción final del NIT.
- **Marcas.** [Save.Validate(r)](../modules/organization/requests/brands/save.go) valida nombre e imagen. [normalizedName](../modules/organization/services/brands/create.go) compacta los espacios en creación y edición. El índice único sobre `lower(nombre)` impide duplicados por diferencias de mayúsculas. El handler devuelve el error en `name`.

Si añades otra restricción única, revisa `saveResponse`. Empresas y Marcas asignan toda violación de unicidad a un único campo. Prueba cada restricción nueva con su mensaje correcto.

## Migraciones y modelos

La [auditoría de Organización](auditoria-organizacion.md) detalla las claves foráneas de las 18 tablas, las restricciones comprobadas y los casos de desactivación. Las [reglas de asignaciones](asignaciones.md) describen los periodos y la cobertura. Al modificar consultas de ocupación, conserva la fecha de Bogotá, el último día inclusivo de asignación y el retiro exclusivo de la vinculación.

Los cambios de esquema son progresivos. Añade una migración posterior cuando la original ya esté aplicada. Usa [el registro del módulo](../modules/organization/database/migrations/migrations.go) y conserva el identificador de cada migración histórica aunque cambie el nombre del archivo Go.

| Cambio | Qué revisar |
| --- | --- |
| Agregar un campo persistente | Migración, modelo, request si es editable, servicios, props, tipos, formulario y pruebas |
| Aumentar una longitud | Migración, `rule.Max`, `maxLength`, mensajes y pruebas del límite |
| Agregar un índice | Migración y pruebas. Si es único, tratamiento del conflicto en el handler |
| Cambiar solo una etiqueta | Página o componente correspondiente |
| Agregar una instrucción como `remove_logo` | Request, servicio y formulario. No necesita columna si no es un dato persistente |

Consulta [la migración de Empresas](../modules/organization/database/migrations/2026_12_21_160713_create_companies_table.go) para tipos y valores predeterminados y [la de Marcas](../modules/organization/database/migrations/2026_12_21_172242_create_brands_table.go) para el índice por expresión. Verifica el destino de la conexión y las migraciones pendientes antes de aplicarlas.

## Configuración de sedes

[General](../modules/organization/handlers/branches/show.go) entrega `settings: null`. [Configuración](../modules/organization/handlers/branchsettings/show.go) reutiliza la ficha e incluye `settings.areas` y `settings.brands`. Cada opción lleva `id`, `name`, `active` (estado del catálogo) y `selected` (vínculo activo). El PATCH envía ambas listas de IDs positivos y distintos. Una lista vacía desactiva las asociaciones editables del grupo.

El [servicio](../modules/organization/services/branchsettings/update.go) bloquea la sede y procesa las dos listas en una transacción. Los vínculos con registros inactivos del catálogo se conservan. Una asociación existente se reactiva en la misma fila. Las relaciones de los modelos incluyen el historial de asociaciones inactivas, por lo que para consultar la disponibilidad hay que comprobar el catálogo y el campo `activo` de la tabla intermedia. Las rutas usan el grupo autenticado de Organización.
