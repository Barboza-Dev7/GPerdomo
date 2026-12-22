# Pruebas, desarrollo y diagnóstico

[Índice](README.md) · [Convenciones](convenciones.md) · [Recetas](recetas.md)

Ejecuta los comandos desde la raíz del repositorio en Debian/WSL. La versión del framework está en [go.mod](../go.mod). Las herramientas del frontend se declaran en [package.json](../package.json). El [README de la plantilla](../README.md) enlaza la guía de instalación del framework.

En una copia nueva, comprueba las versiones de Go y Node contra esos dos archivos. Usa `go mod download` y `npm ci` para preparar las dependencias. Parte de [.env.example](../.env.example) si aún no existe configuración local. Conserva cualquier `.env` existente y comprueba que la conexión corresponda al PostgreSQL de desarrollo antes de migrar. Los nombres de variables del administrador se explican en [acceso y archivos](acceso-y-archivos.md).

## Arranque y comprobaciones

| Objetivo | Comando | Observación |
| --- | --- | --- |
| Ubicar documentación de Laravel Go instalada | `sh .agents/skills/writing-laravel-go-apps/scripts/docs-path.sh` | Consulta en esa carpeta `routing.md`, `models.md`, `validation.md`, `filesystem.md`, `inertia.md` y `testing.md` según corresponda. |
| Comprobar PostgreSQL local | `docker compose ps` | La definición del servicio está en [compose.yaml](../compose.yaml). |
| Iniciar PostgreSQL con Compose | `docker compose up -d postgres` | Si el proyecto usa esta instancia local y está detenida. |
| Consultar rutas | `go run . route:list` | Busca método, URL, nombre y handler. |
| Consultar migraciones | `go run . migrate:status` | Revisa la conexión de destino y todos los pendientes. |
| Aplicar migraciones | `go run . migrate` | Modifica la base configurada. Aplica las migraciones pendientes. |
| Crear el administrador inicial | `go run . db:seed admin` | Revisa primero [el seeder](acceso-y-archivos.md). |
| Servidor de desarrollo | `npm run dev` | Inicia servidor y trabajador de cola con Air, y frontend con Vite. Evita duplicar una sesión ya activa. |

La CLI `laravel` admite los comandos de aplicación equivalentes, por ejemplo `laravel route:list`. Para diagnosticar rutas distingue el puerto del servidor Go del puerto de Vite. Los comandos de migración y seed son de preparación de datos y no forman parte de una ejecución normal de pruebas.

## Elegir qué probar

La [auditoría de Organización](auditoria-organizacion.md) incluye comandos para repetir las pruebas de navegación, desactivación, fecha efectiva, concurrencia y volumen. Las pruebas de caracterización registran el comportamiento actual, incluidos los casos pendientes de corrección.

```sh
# Todo el proyecto
go test ./...
go vet ./...

# Organización con sus subcarpetas, sin reutilizar resultados anteriores
go test ./tests/feature/organization/... -count=1

# Solo un recurso o una operación
go test ./tests/feature/organization/companies -v
go test ./tests/feature/organization/brands -run BrandUpdate -count=1 -v
go test ./tests/feature/organization/branches -count=1 -v
go test ./tests/feature/auth -v

# Formato de Go en modo de consulta
gofmt -l modules/organization services/files tests/feature/organization

# Pruebas de React, tipos, estilo y compilación
npm run test:frontend
npm run types:check
npm run check
npm run build
```

El sufijo `/...` incluye paquetes descendientes. `go test ./tests/feature/organization` por sí solo omite `companies`, `brands` y `branches`. `npm run check -- resources/js` permite aislar problemas del frontend, mientras que `npm run check` revisa el alcance completo. `gofmt -w` y `npm run check:fix` escriben cambios. Acota esos comandos a los archivos que estás modificando.

## Patrón para escribir una prueba

[tests.New(t)](../tests/tests.go) usa las opciones de la aplicación con `laraveltest.RefreshDatabase`, entorno de pruebas y sesiones en memoria. Las pruebas HTTP usan una base de pruebas. Para subidas declara discos falsos antes de enviar archivos.

```go
func TestBrandsIndex(t *testing.T) {
    client := tests.New(t)
    user := client.Create(factories.User)
    client.ActingAs(&user).GetRoute("organization.brands.index").
        AssertOK().AssertInertia("organization/brands/Index")
}
```

Usa `ActingAs` en cada solicitud que necesite identidad. Revisa que el resultado incluya el componente o contenido previsto. Un 200 después de seguir una redirección al login puede ocultar que la prueba nunca llegó al recurso.

| Caso | Ejemplo real |
| --- | --- |
| Invitado, acceso autenticado y página de Inertia | [Listado de Marcas](../tests/feature/organization/brands/index_test.go) |
| Creación, duplicados, logos y campos opcionales | [Alta de Empresas](../tests/feature/organization/companies/store_test.go) · [Alta de Marcas](../tests/feature/organization/brands/store_test.go) |
| PUT JSON y multipart, cambio de imagen y limpieza tras un error | [Edición de Marcas](../tests/feature/organization/brands/update_test.go) · [Edición de Empresas](../tests/feature/organization/companies/update_test.go) |
| Sedes, empresa asociada, ubicación y foto privada | [Listado](../tests/feature/organization/branches/index_test.go) · [Alta](../tests/feature/organization/branches/store_test.go) · [Edición](../tests/feature/organization/branches/update_test.go) |
| Estado inicial, falso explícito y unicidad del NIT | [Modelo de Empresa](../tests/feature/organization/companies/model_test.go) |
| Rutas privadas ausentes en el JSON | [Privacidad](../tests/feature/organization/privacy_test.go) |
| Login, intentos fallidos y logout | [Sesiones](../tests/feature/auth/sessions_test.go) |

Comprueba que las entradas inválidas no persistan cambios. Para archivos usa `laraveltest.FakeDisk("local")` y, cuando compares visibilidad, `laraveltest.FakeDisk("public")`. Comprueba el contenido o existencia en el disco correcto y la ausencia de archivos sobrantes.

## Pruebas de React

`npm run test:frontend` ejecuta Vitest mediante Vite Plus en `tests/frontend`. Los archivos `*.test.tsx` usan `// @vitest-environment happy-dom` para simular el DOM. Monta el componente, comprueba lo que se ve o envía y limpia el montaje y los sustitutos al finalizar.

- [Workspace.test.tsx](../tests/frontend/Workspace.test.tsx) simula una vista rota, comprueba la URL del reintento, muestra una respuesta válida y verifica que otra pestaña conserve su borrador.
- [optimize.test.ts](../tests/frontend/images/optimize.test.ts) comprueba límites, cancelación, proporciones y calidad con el lienzo simulado. En el navegador comprueba también que la salida real sea WebP y el botón de guardar permanezca desactivado durante la conversión.
- [BranchDialog.test.tsx](../tests/frontend/organization/branches/BranchDialog.test.tsx) verifica los datos de edición, quitar y deshacer la retirada de la foto y el PUT a la sede seleccionada.

Las pruebas sustituyen las llamadas al router. Para comprobar la escritura en base de datos y el disco privado ejecuta también las pruebas HTTP de Go.

## Comprobación de la interfaz

En un entorno de prueba y con datos descartables, recorre el flujo afectado. Las pruebas Go comprueban respuestas HTTP y persistencia. TypeScript y el build no ejercitan clics ni la apariencia del navegador.

- Entra por el menú y por la URL. Comprueba que volver a abrir la misma pantalla no duplica su pestaña.
- Cambia de pestaña y recarga. Revisa el título, la selección y el ancho del área de trabajo al expandir el menú.
- Abre creación, provoca un error de validación y corrígelo. Comprueba el aviso, el cierre y la nueva fila.
- Edita dos registros distintos. Verifica que cada uno cargue sus datos y que un alta posterior quede limpia.
- Si hay logo, prueba conservar, sustituir, descartar el reemplazo, quitar y deshacer. Verifica el resultado después de recargar.
- Comprueba filtros activos, cero coincidencias y el estado del listado sin registros. Al cambiar un componente compartido, revisa todas las vistas que lo usan.
- En Sedes, cambia el departamento y comprueba que se vacíe la ciudad. Selecciona una foto vertical, mueve el marco y ajusta el zoom. Compara la vista previa con el resultado 16:9. Vuelve a ajustar y cancela para comprobar que se conserva la selección. Las pruebas HTTP cubren el rechazo de archivos enviados directamente con otra proporción.

## Diagnóstico por síntoma

| Síntoma | Primera comprobación | Paso siguiente |
| --- | --- | --- |
| 404 al guardar | En Red del navegador identifica método y URL, incluida cualquier redirección. Compara con `route:list`. | Si la ruta existe en el código, revisa el proceso que escucha el puerto y la salida de Air. Un binario anterior puede seguir activo. Si la ruta está cargada, revisa el ID y `model.FromRoute`. |
| La página vuelve al login | Revisa la sesión y la cadena de redirecciones. | En pruebas usa `ActingAs`. En el navegador verifica que la sesión corresponde al mismo servidor. |
| «No se pudo mostrar Sede» al abrir General | Comprueba que `settings` llegue como `null` en General y con los arreglos `areas` y `brands` en Configuración. | Mantén `*Settings` en [RenderDetail](../modules/organization/handlers/branches/show.go). Con JSON v2 un mapa nil se serializa como `{}`. Revisa [TestBranchShow](../tests/feature/organization/branches/show_test.go). |
| Pestaña vacía o título ausente | Compara `inertia.Render`, mayúsculas del archivo y clave de `tabs`. | Comprueba que `Index.layout` está asignado y que el enlace usa la URL registrada. |
| «No se pudo mostrar Sedes» o fallo de `map` | Revisa en la consola el componente y en la respuesta de Inertia las props `branches` y `companies`. Una lista sin filas debe ser `[]`. | Si faltan props, contrasta el handler con el proceso que escucha en el puerto. En WSL usa `ss -lntp` y `ls -l /proc/PID/exe` con el PID identificado. Si el binario aparece como `(deleted)`, reinicia el servidor de desarrollo correspondiente y pulsa Reintentar. |
| El modal aparece a la izquierda o sin estilos | Comprueba que Vite entrega el CSS de [app.css](../resources/css/app.css) y que las clases se generan. | Revisa `public/hot` si existe y el proceso de Vite. En desarrollo reinicia Vite si conserva estilos antiguos. Para el despliegue recompila los assets. |
| El registro existe pero el formulario está vacío | Compara el JSON de la fila, `types.ts` y los valores iniciales de `useForm`. | Comprueba los nombres JSON y sus columnas físicas. Revisa la clave de montaje del diálogo. |
| Una imagen no carga | Comprueba `logo_url` o `photo_url`, la respuesta GET autenticada y si el registro tiene ruta relativa. | Revisa la existencia del archivo en el disco local y la versión de la URL si es un logo. No muevas archivos privados al directorio público para resolverlo. |
| El buscador está deshabilitado | Revisa si se pasa `filters` a `TableToolbar`. | Consulta Marcas como ejemplo. Empresas y Sedes no incluyen buscador. |

Para cada cambio verifica también los enlaces de [Docs/README.md](README.md), las rutas documentadas y los ejemplos de código afectados. Evita guardar en la documentación claves, cookies, contraseñas o valores privados del entorno.
