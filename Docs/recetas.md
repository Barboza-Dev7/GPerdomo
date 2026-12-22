# Recetas de implementación

[Índice](README.md) · [Módulo nuevo](modulos.md) · [Backend](backend.md) · [Frontend](frontend.md) · [Pruebas](pruebas.md)

## Añadir un recurso dentro de Organización

Usa **Sedes** como referencia para añadir un recurso al módulo existente. El listado, la creación y la edición están implementados. Sustituye los identificadores de Sedes por los del nuevo recurso. Para filtros locales consulta [Marcas](../resources/js/pages/organization/brands/Index.tsx).

### 1. Acordar el contrato

| Elemento | Ejemplo |
| --- | --- |
| Tipo Go y TypeScript | `Branch` |
| Paquete y colección | `branches` |
| URL de listado y creación | `/organizacion/sedes` |
| URL de actualización | `/organizacion/sedes/{branch}` |
| Nombre de ruta del listado | `organization.branches.index` |
| Clave de Inertia y pestaña | `organization/branches/Index` |
| Ubicación de la página | `resources/js/pages/organization/branches/Index.tsx` |
| Carpeta de pruebas | `tests/feature/organization/branches/` |

Antes de definir columnas decide qué datos son obligatorios, si hay unicidad global o por empresa, qué relaciones existen y quién puede acceder. Revisa si ya existe una tarjeta de ejemplo. Evita duplicarla.

### 2. Conectar la pantalla al panel

1. Crea el handler `Index` en el paquete del recurso. El [ejemplo de Sedes](../modules/organization/handlers/branches/index.go) devuelve `organization/branches/Index` y dos listas, `companies` y `branches`. Define qué recibe la vista antes de escribir la tabla.
2. Registra el GET en el grupo autenticado de [routes/web.go](../modules/organization/routes/web.go). Usa el mismo parámetro de ruta para el PUT y la lectura de archivos. En Sedes es `{branch}`.
3. Crea la [página](../resources/js/pages/organization/branches/Index.tsx) con `Index.layout = [AppLayout]`. Registra en [tabs.ts](../resources/js/components/Panel/tabs.ts) exactamente la clave que devuelve Inertia. Usa `internal: true` si se abre desde otra vista.
4. Añade el enlace desde [Organización](../resources/js/pages/organization/Index.tsx) mediante `tabs['organization/branches/Index'].url`. Verifica la URL directa, la navegación por pestaña y el [contrato del listado vacío](../tests/feature/organization/branches/index_test.go).

El [límite de errores](frontend.md#errores-de-renderizado-por-pestaña) protege el panel si falla una vista. Mantén las pruebas de las props requeridas para detectar el problema en el servidor.

### 3. Conectar datos y escrituras

1. **Persistencia.** Crea la migración en `modules/organization/database/migrations/` y agrégala a [All](../modules/organization/database/migrations/migrations.go). Define el modelo singular en `models/branch.go`. Comprueba sus nombres físicos y tipos. Revisa [los comandos de migración](pruebas.md).
2. **Listado.** Cambia `Index` para ordenar los registros y enviar los registros y las opciones que requiere el formulario. Entrega una lista vacía cuando no haya datos. Define `types.ts` en la carpeta de la página e impórtalo desde la tabla y el diálogo.
3. **Contador.** Si la tarjeta muestra un total, obtén el valor desde [el handler principal](../modules/organization/handlers/organization/index.go), pásalo como prop y sustituye el número fijo en `sectionsFor`. Define si cuenta todos o solo los activos.
4. **Entrada.** Implementa `requests/branches/save.go`. Valida en Go incluso si el formulario ya tiene restricciones HTML. Si hay logos, reutiliza [requests.Logo](../modules/organization/requests/logo.go).
5. **Servicios.** Añade `services/branches/create.go` y `update.go`. Asigna los campos aceptados de forma explícita. Cuando corresponda, usa [SavePrivate](acceso-y-archivos.md).
6. **HTTP.** Añade `handlers/branches/store.go` y `update.go`. Registra POST y PUT al disponer de sus handlers. En edición, carga el modelo de la ruta y valida el acceso antes de escribir. Devuelve los errores en la clave del formulario y redirige al listado al guardar.
7. **Interfaz.** En `Index.tsx`, coloca «Nueva sede» en la propiedad `action` de `PageHeader` y usa `TableContainer` sin barra de herramientas. Abre `BranchDialog.tsx` desde crear y editar. Toma [BranchDialog](../resources/js/pages/organization/branches/BranchDialog.tsx) como ejemplo de `SideModal` y `useForm`. Incluye solo los controles necesarios.
8. **Pruebas.** Verifica creación, edición, valores nulos, permisos, errores y conservación de datos ante fallos. Comprueba el listado vacío, el registro nuevo y los indicadores tras volver a la pestaña del módulo.

## Agregar un campo a un recurso existente

Ejemplo hipotético de teléfono opcional para Empresas. Antes de editar, busca `trade_name` y `nombre_comercial` en el recurso. Ese par muestra un campo opcional completo de extremo a extremo.

| Paso | Cambio |
| --- | --- |
| 1. Tabla | Crea una migración posterior y regístrala. Define un texto que admita NULL para los registros existentes. |
| 2. Modelo | Declara `Phone *string` con la clave JSON y el tag `db` que corresponda a la columna elegida. |
| 3. Entrada | Añade `Phone` al [request](../modules/organization/requests/companies/save.go). Decide longitud, normalización y tratamiento del vacío. |
| 4. Escritura | Asigna el valor en [Create](../modules/organization/services/companies/create.go) y en el mapa de [Update](../modules/organization/services/companies/update.go). |
| 5. Lectura | Añade `phone` a la fila de [Index](../modules/organization/handlers/companies/index.go). Si falta aquí, el modal de edición puede abrirse vacío aunque el dato esté guardado. |
| 6. React | Declara `phone: string \| null` en [types.ts](../resources/js/pages/organization/companies/types.ts). Inicializa `phone: company?.phone ?? ''` en [el diálogo](../resources/js/pages/organization/companies/CompanyDialog.tsx) y enlaza `TextField`. |
| 7. Verificación | Prueba guardar, modificar y vaciar el teléfono. Vuelve a abrir la edición. Si agregas una columna visible, ajusta también el encabezado y `EmptyState.columns`. |

## Cambiar una regla o un componente común

- **Límite del logo.** Revisa [regla de servidor](../modules/organization/requests/logo.go), [ayuda y selector](../resources/js/components/Forms/LogoUpload.tsx) y los tests de subida en ambos recursos. Prueba un archivo válido, uno apenas superior al límite y contenido inválido.
- **Forma del logo.** Cambia [TableLogo](../resources/js/components/Tables/TableLogo.tsx) y la previsualización de `LogoUpload`. Comprueba imágenes verticales, horizontales y el icono de respaldo.
- **Título de todos los modales.** Ajusta [SideModal](../resources/js/components/UI/SideModal.tsx). Si solo cambia la frase de una pantalla, edita el `title` de su diálogo.
- **Buscador de una tabla.** Sigue la configuración de `filters` en Marcas. Si la consulta pasa al servidor, alinea los filtros y totales con las props y conserva los parámetros al navegar.
- **Renombrar una página.** Revisa el archivo TSX, `inertia.Render`, `tabs`, enlaces, `previousKeys` y `AssertInertia`. Cambiar una clave de componente no implica cambiar la URL, el almacenamiento ni el historial de migraciones.
