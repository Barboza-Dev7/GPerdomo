# Convenciones de desarrollo

[Índice](README.md) · [Arquitectura](arquitectura.md) · [Recetas](recetas.md) · [Pruebas](pruebas.md)

Antes de añadir una funcionalidad, revisa [AGENTS.md](../AGENTS.md) y un recurso similar. Para una ficha con empresa, ubicación y foto usa [Sedes](../resources/js/pages/organization/branches/). Para un catálogo con filtros locales consulta [Marcas](../resources/js/pages/organization/brands/).

## Nombres y contratos

| Elemento | Convención | Ejemplo |
| --- | --- | --- |
| Módulo | Inglés, minúsculas, carpeta y paquete con el mismo nombre | `organization` |
| Recurso | Inglés, plural en rutas internas del código, carpetas y colecciones | `companies`, `brands`, `branches` |
| Modelo | Inglés, singular, PascalCase | `Company`, `Brand`, `Branch` |
| Handlers del módulo | Archivo por acción, función Go pública | `index.go → Index`, `store.go → Store`, `update.go → Update` |
| Requests | `Save` compartido si las reglas coinciden. Separar cuando la entrada o las reglas diverjan | `requests/brands/save.go` |
| Servicios | Verbo en inglés, operación acotada | `services/brands/create.go → Create` |
| Ruta nombrada | Módulo, recurso y acción separados por punto | `organization.companies.update` |
| Página | Clave exacta de Inertia y de la pestaña, con `Index` en mayúscula inicial | `organization/companies/Index` |
| React | Componentes PascalCase, variables camelCase, hooks con prefijo `use` | `CompanyDialog`, `openDialog`, `useTabs` |
| Datos | Los campos de formulario y fila usan las claves del contrato. Las props del panel usan camelCase | `legal_name`, `logo_url`, `totalCompanies` |
| Pantalla | Etiquetas, mensajes y URL de navegación en español | `Editar empresa`, `/organizacion/empresas` |
| Pruebas Go | Archivos `*_test.go` por comportamiento, pruebas `Test…` | `tests/feature/organization/brands/update_test.go` |
| Pruebas React | Archivos `*.test.tsx` en `tests/frontend`, por recurso o componente compartido | `organization/branches/BranchDialog.test.tsx` |

**Compatibilidad.** Las tablas, columnas, carpetas de almacenamiento y nombres de migraciones ya registrados conservan sus identificadores históricos en español. No deduzcas el nombre físico a partir del tipo Go. Revisa `TableName()`, los tags `db` y el registro de migraciones. Los identificadores antiguos de pestañas están en `previousKeys`.

## Decisiones compartidas

- **Backend.** El handler resuelve la solicitud y devuelve la respuesta. Valida los datos en Go, incluso cuando React ya los transforma. Delega la escritura y el manejo de archivos al servicio del recurso. Consulta [Backend](backend.md).
- **Interfaz.** Reutiliza la paleta de [app.css](../resources/css/app.css), las tablas de [Tables](../resources/js/components/Tables/) y el panel [SideModal](../resources/js/components/UI/SideModal.tsx). Mantén el formulario dentro del recurso. El modal aplica las mayúsculas y la sombra del título.
- **Pestañas.** Registra la clave de Inertia en [tabs.ts](../resources/js/components/Panel/tabs.ts). Cada vista de [Workspace](../resources/js/components/Panel/Workspace.tsx) ya tiene su propio límite de errores. Distingue una colección vacía de una respuesta incompleta.
- **Archivos.** Usa el disco privado para fotos y logos. Expón una URL autenticada y oculta la ruta interna. Consulta el [ciclo de guardado](acceso-y-archivos.md).
- **Verificación.** Prueba el comportamiento afectado. Si una operación cambia datos compartidos, revisa también las pantallas que los consumen. Actualiza el [índice](README.md), los contratos y los ejemplos afectados en el mismo cambio.
