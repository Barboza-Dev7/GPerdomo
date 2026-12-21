# Recetas de implementación

[Índice](README.md) · [Módulo nuevo](modulos.md) · [Backend](backend.md) · [Frontend](frontend.md) · [Pruebas](pruebas.md)

## Añadir un recurso dentro de Organización

Ejemplo de trabajo para **Sedes**. Los nombres y fragmentos siguientes son ilustrativos. La pantalla y la tabla de Sedes aún no están implementadas. Para ver un recurso funcionando, abre [Marcas](../resources/js/pages/organization/brands/Index.tsx).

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

### 2. Abrir una primera pantalla

Crea `modules/organization/handlers/branches/index.go`. Esta versión mínima sirve para verificar la navegación antes de definir la base de datos.

```go
package branches

import (
    "go.laravel.com/inertia"
    "go.laravel.com/web"
)

func Index(r *web.Request) *web.Response {
    return inertia.Render("organization/branches/Index")
}
```

Importa `app/modules/organization/handlers/branches` en [routes/web.go](../modules/organization/routes/web.go) y añade la línea dentro del grupo autenticado existente.

```go
route.Get("/organizacion/sedes", branches.Index).Name("organization.branches.index")
```

El módulo ya está registrado. Esta operación no requiere otro `organization.New()` en bootstrap.

En `resources/js/pages/organization/branches/Index.tsx` escribe la primera vista.

```tsx
import PageHeader from '../../../components/UI/PageHeader';
import AppLayout from '../../../layouts/AppLayout';

export default function Index() {
    return <PageHeader title="Sedes" subtitle="Establecimientos y ubicaciones" />;
}

Index.layout = [AppLayout];
```

Agrega la entrada dentro de [tabs](../resources/js/components/Panel/tabs.ts).

```ts
'organization/branches/Index': {
    label: 'Sedes',
    url: '/organizacion/sedes',
    icon: 'pin',
    internal: true,
},
```

En [la página de Organización](../resources/js/pages/organization/Index.tsx), localiza la sección Sedes y añade `href: tabs['organization/branches/Index'].url`. `SectionTitle` ya crea el enlace cuando hay `href`. Prueba el acceso como visitante y con sesión iniciada siguiendo [index_test.go](../tests/feature/organization/brands/index_test.go).

### 3. Conectar datos y escrituras

1. **Persistencia.** Crea la migración en `modules/organization/database/migrations/` y agrégala a [All](../modules/organization/database/migrations/migrations.go). Define el modelo singular en `models/branch.go`. Comprueba sus nombres físicos y tipos. Revisa [los comandos de migración](pruebas.md).
2. **Listado.** Cambia `Index` para ordenar los registros y enviar `branches`. Entrega una lista vacía cuando no haya datos. Define `types.ts` en la carpeta de la página e impórtalo desde la tabla y el diálogo.
3. **Contador.** Si la tarjeta muestra un total, obtén el valor desde [el handler principal](../modules/organization/handlers/organization/index.go), pásalo como prop y sustituye el número fijo en `sectionsFor`. Define si cuenta todos o solo los activos.
4. **Entrada.** Implementa `requests/branches/save.go`. Valida en Go incluso si el formulario ya tiene restricciones HTML. Si hay logos, reutiliza [requests.Logo](../modules/organization/requests/logo.go).
5. **Servicios.** Añade `services/branches/create.go` y `update.go`. Asigna los campos aceptados de forma explícita. Cuando corresponda, usa [SavePrivate](acceso-y-archivos.md).
6. **HTTP.** Añade `handlers/branches/store.go` y `update.go`. Registra POST y PUT al disponer de sus handlers. En edición, carga el modelo de la ruta y valida el acceso antes de escribir. Devuelve los errores en la clave del formulario y redirige al listado al guardar.
7. **Interfaz.** Usa `TableContainer` y `TableToolbar` en `Index.tsx`. Abre `BranchDialog.tsx` desde crear y editar. Toma [BrandDialog](../resources/js/pages/organization/brands/BrandDialog.tsx) como ejemplo de `SideModal` y `useForm`. Incluye solo los controles necesarios.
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
