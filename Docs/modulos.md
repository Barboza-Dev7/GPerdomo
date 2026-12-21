# Cómo conectar un módulo en GPerdomo

Organización es el ejemplo mínimo. Su página está en [`/organizacion`](http://localhost:8000/organizacion) y requiere iniciar sesión. Usa el mismo `go.mod`, la misma sesión y el mismo panel que el resto de la aplicación.

## 1. Decide los nombres

Para crear otro módulo, sustituye los nombres de la segunda columna por los del nuevo módulo. Conserva las mayúsculas y minúsculas exactas de la ruta del componente.

| Elemento | Organización | Ejemplo para Inventario |
| --- | --- | --- |
| Carpeta y paquete Go | `organizacion` | `inventario` |
| URL | `/organizacion` | `/inventario` |
| Nombre de ruta | `organizacion.index` | `inventario.index` |
| Componente de Inertia y clave de pestaña | `organizacion/Index` | `inventario/Index` |
| Archivo bajo `resources/js/pages/` | `organizacion/Index.tsx` | `inventario/Index.tsx` |
| Etiqueta visible | Organización | Inventario |

## 2. Conecta el backend

1. Crea el [handler del recurso](../modules/organizacion/handlers/organizacion/organizacion.go) bajo `modules/<modulo>/handlers/<recurso>/`. La función `Index` devuelve `inertia.Render("organizacion/Index")` para la página inicial de Organización.
2. Define la URL y el nombre de la ruta en [routes/web.go del módulo](../modules/organizacion/routes/web.go). Agrupa las rutas privadas con `auth.Authenticate{}`. La sesión identifica al usuario. Cuando una acción requiera permisos, compruébalos también en el servidor.
3. Crea el [registro del módulo](../modules/organizacion/organizacion.go). El tipo `Module` implementa `Register(app *laravel.Registrar) error` y llama a `app.Web(routes.Web)`. Importa el paquete de rutas del propio módulo.
4. En [bootstrap/app.go](../bootstrap/app.go), importa `"app/modules/organizacion"` y añade `organizacion.New()` a la lista existente de `Packages`. Hazlo una sola vez. Para el siguiente módulo agrega otro elemento a la misma lista.

```go
Packages: []laravel.Package{
    organizacion.New(),
},
```

`main.go` ya llama a `bootstrap.Options()`. Laravel ejecuta `Register` al iniciar la aplicación. No dupliques las rutas en el archivo global `routes/web.go`.

Una vista sencilla puede funcionar sin modelos, servicios ni tablas. Cuando el módulo tenga migraciones propias, declara su lista en `database/migrations` del módulo y regístrala con `app.Migrations(migrations.All...)` en `Register`. Revisa el orden de las dependencias antes de añadir claves foráneas.

## 3. Conecta la vista y las pestañas

1. Crea [Index.tsx](../resources/js/pages/organizacion/Index.tsx) dentro de la carpeta del módulo en `resources/js/pages/`. Exporta la página por defecto y asigna `Index.layout = [AppLayout]` para conservar el menú, la cuenta y las pestañas. Usa los colores de [app.css](../resources/css/app.css).
2. Reutiliza un icono de [Icon.tsx](../resources/js/components/Panel/Icon.tsx) o añade su trazado a `paths`.
3. Añade una entrada en [tabs.ts](../resources/js/components/Panel/tabs.ts). La clave debe coincidir exactamente con el nombre que recibe `inertia.Render`, sin extensión. El valor de `url` debe coincidir con la ruta GET.

```ts
'organizacion/Index': { label: 'Organización', url: '/organizacion', icon: 'organization' },
```

La lista `modules` alimenta el menú lateral, el botón `+` y el buscador. Si una vista solo debe abrirse desde otra pantalla, conserva su entrada en `tabs` y exclúyela de `modules`, como se hace con `Profile`.

## 4. Verifica la integración

Agrupa las pruebas en `tests/feature/<modulo>/<recurso>/`. Deja las pruebas del panel principal en la carpeta del módulo, como en [Organización](../tests/feature/organizacion/index_test.go). Para cada recurso, separa el listado, la creación, la edición y el modelo en archivos propios, como en [Empresas](../tests/feature/organizacion/empresas/). Comprueba que el invitado vuelve al login y que el usuario autenticado recibe el componente correcto.

Desde la raíz del proyecto, sustituye `organizacion` por tu módulo. El sufijo `/...` incluye las pruebas de sus subcarpetas.

```sh
go test ./tests/feature/organizacion/...
go test ./...
go vet ./...
npm run types:check
npm run check
npm run build
```

Con la aplicación en marcha, abre el módulo desde el menú y el buscador. Comprueba que solo se abre una pestaña, que se restaura al recargar y que puedes cerrarla para volver a la anterior.
