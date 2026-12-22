# Sesiones y archivos privados

[Índice](README.md) · [Contratos de Organización](backend.md) · [Pruebas](pruebas.md)

## Administrador inicial

[admin.go](../database/seeders/admin.go) lee `ADMIN_EMAIL` y `ADMIN_PASSWORD` del entorno. Configúralas en el entorno local que usa Laravel Go. No incluyas credenciales en la documentación, en fixtures o en el control de versiones.

Con la tabla de usuarios migrada, ejecuta solo el seeder que corresponda. Este comando puede insertar un usuario en la base configurada.

```sh
go run . db:seed admin
```

El seeder valida los valores, calcula el hash de la contraseña y llama a `FirstOrCreate` por correo. Si el correo ya existe, conserva la contraseña actual. Cambiar la variable y repetir el seeder no restablece una contraseña. [seeders.go](../database/seeders/seeders.go) registra también el seeder `database`, que crea un usuario de ejemplo. Evita ejecutar todos los seeders si solo necesitas el administrador.

## Inicio y cierre de sesión

| Solicitud | Comportamiento |
| --- | --- |
| GET `/` | [welcome.Show](../handlers/welcome/welcome.go) presenta la bienvenida al visitante. |
| GET `/login` | `sessions.Create` muestra `Welcome` con `showLogin: true`. La pantalla usa [LoginForm](../resources/js/components/Auth/LoginForm.tsx). |
| POST `/login` | `sessions.Store` valida correo y contraseña y usa `auth.AttemptThrottled` con `rate.PerMinute(5)` y recordar sesión desactivado. Vuelve al destino solicitado o al dashboard. |
| GET `/dashboard` y `/profile` | Rutas autenticadas de [dashboard](../handlers/dashboard/dashboard.go) y [perfil](../handlers/profile/profile.go). |
| POST `/logout` | `sessions.Destroy` cierra la sesión, limpia el historial de Inertia y redirige a la bienvenida. |

Consulta [routes/web.go](../routes/web.go) y [sessions.go](../handlers/sessions/sessions.go). Las rutas para invitados usan `RedirectIfAuthenticated`. No hay registro público de usuarios en esas rutas. El acceso se comprueba contra los usuarios de la base, no contra las variables del seeder en cada login.

[bootstrap/app.go](../bootstrap/app.go) agrega `auth.Session[models.User]` al grupo web y activa el historial cifrado de Inertia. La función `share` entrega `name` y `status`. En una sesión autenticada añade `userName` y `panelKey`. Esta última es una clave aleatoria del panel para separar las pestañas por sesión.

Consulta `SESSION_DRIVER` y `SESSION_LIFETIME` en el entorno del despliegue. [.env.example](../.env.example) propone `database` y 120 minutos. Es una referencia de configuración, no una garantía de duración de todas las sesiones.

**Límite actual.** El nombre Admin proviene del seeder. Las rutas de [Organización](../modules/organization/routes/web.go) exigen autenticación y actualmente comparten ese nivel de acceso. Si un recurso requiere restricciones por rol o registro, define y comprueba la autorización del lado del servidor, incluida la descarga. Ocultar un botón solo cambia la interfaz.

## Dónde guardar cada archivo

| Ubicación | Uso |
| --- | --- |
| `public/` | Recursos estáticos públicos de la aplicación y compilados de Vite. |
| `storage/app/public/` | Disco `public`, para contenido que puede publicarse bajo `/storage`. |
| `storage/app/private/` | Disco `local` que usa explícitamente [SavePrivate](../services/files/private.go). |

Empresas emplea `organizacion/empresas/logos` y Marcas `organizacion/marcas/logos`. El servicio del recurso fija el directorio. Los modelos guardan una ruta relativa. Conserva juntos el respaldo de la base y el del disco privado para poder reconstruir las referencias.

## Ciclo de un archivo

1. [LogoUpload](../resources/js/components/Forms/LogoUpload.tsx) permite previsualizar, descartar, quitar y deshacer. La vista previa de un archivo nuevo es una URL temporal del navegador que se libera al cambiar la selección o desmontar el componente.
2. [requests.Logo](../modules/organization/requests/logo.go) comprueba el contenido y el límite de 2048 KB. Al crear o editar una empresa o marca, el logo nuevo debe ser PNG, JPG o WebP y cuadrado (1:1). Go compara el ancho y el alto en píxeles sin redondear. Si no se adjunta un archivo, el logo existente se conserva salvo que se solicite quitarlo. Al cambiar las reglas ajusta también `accept`, la ayuda de la vista y las pruebas.
3. El servicio llama a `files.SavePrivate(ctx, directory, previous, upload, remove, persist)`. `persist` es la función que recibe la ruta resultante o `nil` y ejecuta la escritura de base de datos. Compara [crear empresa](../modules/organization/services/companies/create.go) con [actualizar marca](../modules/organization/services/brands/update.go).
4. [El handler de logos](../modules/organization/handlers/logos/show.go) obtiene el registro mediante el ID de la ruta. Con un logo devuelve `web.DiskFile` del disco local con `private, no-store` y `nosniff`. Sin logo devuelve 404. El listado entrega `logo_url` y los modelos ocultan `Logo` mediante `json:"-"`.

| Operación | Resultado esperado de `SavePrivate` |
| --- | --- |
| Sin archivo nuevo ni solicitud de borrado | Llama a `persist` con la ruta anterior. En creación puede ser `nil`. |
| Reemplazar | Guarda primero el archivo nuevo, persiste la ruta y después intenta eliminar el anterior. |
| Quitar | Persiste `nil` y después intenta eliminar el anterior. |
| Falla la subida | Devuelve el error antes de invocar `persist`. |
| Falla la escritura en PostgreSQL | Conserva el anterior e intenta borrar el nuevo. Devuelve los errores de escritura y limpieza que se hayan producido. |
| Falla la eliminación anterior después del éxito | Registra el fallo en el log. La escritura ya se completó y puede quedar un archivo huérfano. |

El sistema de archivos y PostgreSQL no comparten una transacción. Si más adelante usas una transacción externa, revisa en qué momento queda confirmado el cambio antes de borrar el original.

## Foto de sede

[PhotoUpload](../resources/js/components/Forms/PhotoUpload.tsx) acepta JPG, PNG o WebP de cualquier proporción. [BranchDialog](../resources/js/pages/organization/branches/BranchDialog.tsx) configura un máximo de 5 MB y 40 megapíxeles para el original. [ImageCropper](../resources/js/components/Forms/ImageCropper.tsx) permite seleccionar un encuadre 16:9. Al aplicar, el [Worker](../resources/js/services/images/optimize.worker.ts) dibuja directamente esa región del original a un máximo de 1920 × 1080 px, sin ampliar. Intenta WebP con calidad 85 % y baja a 75, 65 y 55 % si supera 2 MB. Cada intento parte del mismo lienzo.

En el [request de Sedes](../modules/organization/requests/branches/save.go), `Save.Validate` exige un WebP de hasta 2 MB cuando se adjunta una foto. El [handler](../modules/organization/handlers/branches/store.go) llama a `PhotoError()` para comprobar que la imagen se pueda decodificar, que su lado mayor mida como máximo 1920 px y que la proporción sea exactamente 16:9 (`ancho × 9 = alto × 16`). Se guarda únicamente el WebP recortado. Las fotos anteriores se conservan hasta que se reemplacen o retiren. Los logos usan la configuración 1:1 de LogoUpload.

| Acción en edición | Datos enviados | Efecto al guardar |
| --- | --- | --- |
| Conservar o descartar el reemplazo | Sin archivo nuevo, `remove_photo=false` | Mantiene la foto original. |
| Seleccionar una foto válida | Archivo en `photo`, `remove_photo=false` | Guarda la nueva y solicita la limpieza de la anterior. |
| Quitar la foto existente | Sin archivo nuevo, `remove_photo=true` | Deja `sedes.foto` en NULL y solicita la eliminación del archivo. |

**Deshacer** revierte la retirada antes de enviar. Cancelar el modal deja el registro sin cambios. [El servicio de edición](../modules/organization/services/branches/update.go) usa `SavePrivate` con el directorio `organizacion/sedes/fotos` del disco local.

[photos.Show](../modules/organization/handlers/photos/show.go) atiende GET `/organizacion/sedes/{branch}/foto` con sesión. Lee la ruta del registro, devuelve 404 si falta la sede o la foto y aplica `private, no-store` y `nosniff`. El listado omite `photo_url` cuando no hay foto. La ruta interna nunca se incluye en la fila.

## Cómo incorporar PDF u otros adjuntos

`SavePrivate` coordina un archivo por operación y no define formatos. Para otro tipo de archivo, crea reglas específicas de contenido y tamaño, elige el directorio en el servicio y define el acceso de lectura. Prepara un control de selección adecuado al formato. Para múltiples adjuntos define sus registros, su relación y qué hacer ante un fallo parcial. La regla de logos y la previsualización de imágenes son específicas de imágenes.
