# GPerdomo · Índice de desarrollo

Busca la tarea con **Ctrl + F**. Los enlaces apuntan a los archivos del repositorio. Si estás en un editor, abre la ruta desde la raíz respetando mayúsculas y minúsculas.

[Auditoría de Organización y pendientes de cierre](auditoria-organizacion.md) · [Checklist de asignaciones y comparación con PHP](asignaciones-checklist.md)

## Guías por tarea

| Quiero… | Abrir |
| --- | --- |
| Entender el arranque, las capas, las convenciones y los límites actuales | [Arquitectura](arquitectura.md) |
| Consultar nombres, idioma, componentes y criterios de desarrollo | [Convenciones](convenciones.md) |
| Conectar otro módulo, por ejemplo Inventario | [Crear un módulo](modulos.md) |
| Agregar un recurso dentro de Organización o un campo a uno existente | [Recetas de implementación](recetas.md) |
| Entender la ocupación de puestos, traslados, apoyos, encargos y ausencias | [Asignaciones laborales y movimientos entre sedes](asignaciones.md) |
| Entender las rutas, los handlers, requests, servicios y tablas | [Backend y contratos](backend.md) |
| Crear una vista, una pestaña, una tabla o un formulario | [Frontend y componentes](frontend.md) |
| Crear el administrador, revisar el login o guardar un archivo privado | [Sesiones y archivos](acceso-y-archivos.md) |
| Ejecutar pruebas o investigar un 404, un logo roto o estilos faltantes | [Pruebas y diagnóstico](pruebas.md) |

## Localizador de archivos

**Sedes → Ver → Configuración** permite seleccionar áreas y marcas y revisar el resumen antes de guardar. Consulta la [vista](../resources/js/pages/organization/branches/BranchSettings.tsx), el [servicio](../modules/organization/services/branchsettings/update.go) y las [pruebas](../tests/feature/organization/branchsettings/update_test.go).

**Ver sede** abre la [ficha](../resources/js/pages/organization/branches/Show.tsx) y su [sección General](../resources/js/pages/organization/branches/BranchGeneral.tsx). Consulta el [handler](../modules/organization/handlers/branches/show.go) y las [claves de pestañas](../resources/js/components/Panel/tabs.ts).

La tarjeta **Áreas y departamentos** permite buscar, crear, editar y desactivar áreas. Consulta el [handler](../modules/organization/handlers/areas/index.go), la [vista](../resources/js/pages/organization/areas/Index.tsx) y el [modal](../resources/js/pages/organization/areas/AreaDialog.tsx). Cada área contiene sus departamentos. Consulta el [modal de departamentos](../resources/js/pages/organization/areas/DepartmentDialog.tsx), los [handlers](../modules/organization/handlers/departments/) y las [pruebas](../tests/feature/organization/departments/).

**Cargos** permite crear, editar, filtrar y desactivar cargos por área y departamento opcional. Consulta la [vista y reglas](frontend.md#cargos), los [handlers](../modules/organization/handlers/jobtitles/) y las [pruebas](../tests/feature/organization/jobtitles/).

### Aplicación y navegación

| Tarea o palabra clave | Archivo de entrada |
| --- | --- |
| Inicio de Go, configuración, paquetes, middleware, propiedades compartidas | [main.go](../main.go) → [bootstrap/app.go](../bootstrap/app.go) |
| Inicio de sesión, salida y redirección | [Rutas](../routes/web.go) · [Sesiones](../handlers/sessions/sessions.go) · [Formulario](../resources/js/components/Auth/LoginForm.tsx) |
| Usuario actual, seeder admin, datos de prueba | [User](../models/user.go) · [Admin](../database/seeders/admin.go) · [Factory](../database/factories/user.go) |
| Pantalla de bienvenida, dashboard, perfil y errores | [Welcome](../resources/js/pages/Welcome.tsx) · [Dashboard](../resources/js/pages/Dashboard.tsx) · [Profile](../resources/js/pages/Profile.tsx) · [Error](../resources/js/pages/Error.tsx) |
| HTML inicial, arranque de React, Vite | [app.html](../resources/views/app.html) · [app.tsx](../resources/js/app.tsx) · [vite.config.ts](../vite.config.ts) |
| Layout, tamaños, paleta, fondos y marca GP | [AppLayout](../resources/js/layouts/AppLayout.tsx) · [panel.css](../resources/css/panel.css) · [app.css](../resources/css/app.css) · [Logo](../resources/js/components/Logo.tsx) |
| Menú lateral, encabezado, buscador, menú del administrador | [Sidebar](../resources/js/components/Panel/Sidebar.tsx) · [Header](../resources/js/components/Panel/Header.tsx) · [ModuleSearch](../resources/js/components/Panel/ModuleSearch.tsx) · [AccountMenu](../resources/js/components/Panel/AccountMenu.tsx) |
| Registrar pantalla, abrir o cerrar pestañas, conservar estado | [tabs.ts](../resources/js/components/Panel/tabs.ts) · [useTabs](../resources/js/components/Panel/useTabs.ts) · [TabBar](../resources/js/components/Panel/TabBar.tsx) · [Workspace](../resources/js/components/Panel/Workspace.tsx) |
| Pestaña en blanco, error de renderizado o reintento | [ErrorBoundary](../resources/js/components/UI/ErrorBoundary.tsx) · [Prueba de aislamiento](../tests/frontend/Workspace.test.tsx) · [Diagnóstico](pruebas.md#diagnóstico-por-síntoma) |

### Organización

| Operación | Empresas | Marcas | Sedes |
| --- | --- | --- | --- |
| Tabla y columnas | [Migración](../modules/organization/database/migrations/2026_12_21_160713_create_companies_table.go) | [Migración](../modules/organization/database/migrations/2026_12_21_172242_create_brands_table.go) | [Migración](../modules/organization/database/migrations/2026_12_21_235500_create_branches_table.go) |
| Modelo y nombres de columnas | [Company](../modules/organization/models/company.go) | [Brand](../modules/organization/models/brand.go) | [Branch](../modules/organization/models/branch.go) |
| Consultar, ordenar y enviar datos | [Index](../modules/organization/handlers/companies/index.go) | [Index](../modules/organization/handlers/brands/index.go) | [Index](../modules/organization/handlers/branches/index.go) |
| Validar datos | [Save](../modules/organization/requests/companies/save.go) | [Save](../modules/organization/requests/brands/save.go) | [Save](../modules/organization/requests/branches/save.go) |
| Crear | [Store](../modules/organization/handlers/companies/store.go) → [Create](../modules/organization/services/companies/create.go) | [Store](../modules/organization/handlers/brands/store.go) → [Create](../modules/organization/services/brands/create.go) | [Store](../modules/organization/handlers/branches/store.go) → [Create](../modules/organization/services/branches/create.go) |
| Editar | [Update HTTP](../modules/organization/handlers/companies/update.go) → [Servicio](../modules/organization/services/companies/update.go) | [Update HTTP](../modules/organization/handlers/brands/update.go) → [Servicio](../modules/organization/services/brands/update.go) | [Update HTTP](../modules/organization/handlers/branches/update.go) → [Servicio](../modules/organization/services/branches/update.go) |
| Listado, columnas, filtros e indicadores | [Index.tsx](../resources/js/pages/organization/companies/Index.tsx) | [Index.tsx](../resources/js/pages/organization/brands/Index.tsx) | [Index.tsx](../resources/js/pages/organization/branches/Index.tsx) |
| Formulario y tipos | [CompanyDialog](../resources/js/pages/organization/companies/CompanyDialog.tsx) · [types.ts](../resources/js/pages/organization/companies/types.ts) | [BrandDialog](../resources/js/pages/organization/brands/BrandDialog.tsx) · [types.ts](../resources/js/pages/organization/brands/types.ts) | [BranchDialog](../resources/js/pages/organization/branches/BranchDialog.tsx) · [types.ts](../resources/js/pages/organization/branches/types.ts) |
| Pruebas | [companies](../tests/feature/organization/companies/) | [brands](../tests/feature/organization/brands/) | [branches](../tests/feature/organization/branches/) |

### Elementos compartidos

| Tarea | Dónde cambiarla |
| --- | --- |
| Registrar Organización, rutas o migraciones | [Paquete](../modules/organization/organization.go) · [Rutas](../modules/organization/routes/web.go) · [Registro de migraciones](../modules/organization/database/migrations/migrations.go) |
| Totales y tarjetas de Organización | [Consulta](../modules/organization/handlers/organization/index.go) · [Vista principal](../resources/js/pages/organization/Index.tsx) |
| Iconos, encabezados, indicadores, botones y panel lateral de edición | [Icon](../resources/js/components/UI/Icon.tsx) · [PageHeader](../resources/js/components/UI/PageHeader.tsx) · [SummaryCards](../resources/js/components/UI/SummaryCards.tsx) · [Button](../resources/js/components/UI/Button.tsx) · [SideModal](../resources/js/components/UI/SideModal.tsx) |
| Campos, errores, interruptor y botones de formulario | [TextField y TextArea](../resources/js/components/Forms/TextField.tsx) · [Switch](../resources/js/components/Forms/Switch.tsx) · [FormActions](../resources/js/components/Forms/FormActions.tsx) |
| Logo, vista previa, formatos, almacenamiento y lectura | [LogoUpload](../resources/js/components/Forms/LogoUpload.tsx) · [Regla](../modules/organization/requests/logo.go) · [Prueba 1:1](../tests/feature/organization/logo_test.go) · [SavePrivate](../services/files/private.go) · [Entrega](../modules/organization/handlers/logos/show.go) |
| Departamento y ciudad de Colombia | [LocationSelect](../resources/js/components/Forms/LocationSelect.tsx) · [JSON](../resources/data/colombia.json) · [Validación Go](../resources/data/locations.go) · [Actualizar catálogo](arquitectura.md#ubicaciones-y-fotos-de-sedes) |
| Recortar y optimizar logos 1:1 y fotos de sedes 16:9 | [PhotoUpload](../resources/js/components/Forms/PhotoUpload.tsx) · [ImageCropper](../resources/js/components/Forms/ImageCropper.tsx) · [Encuadre](../resources/js/services/images/crop.ts) · [Servicio](../resources/js/services/images/optimize.ts) · [Web Worker](../resources/js/services/images/optimize.worker.ts) |
| Foto de sede, validación y acceso privado | [Request](../modules/organization/requests/branches/save.go) · [Entrega](../modules/organization/handlers/photos/show.go) · [Prueba del modal](../tests/frontend/organization/branches/BranchDialog.test.tsx) |
| Tabla, buscador, estado, editar, logo, sin resultados y pie | [TableContainer](../resources/js/components/Tables/TableContainer.tsx) · [TableToolbar](../resources/js/components/Tables/TableToolbar.tsx) · [StatusBadge](../resources/js/components/Tables/StatusBadge.tsx) · [EditButton](../resources/js/components/Tables/EditButton.tsx) · [TableLogo](../resources/js/components/Tables/TableLogo.tsx) · [EmptyState](../resources/js/components/Tables/EmptyState.tsx) · [TableFooter](../resources/js/components/Tables/TableFooter.tsx) |

## Para quien edita el proyecto, incluida una IA

1. Lee [AGENTS.md](../AGENTS.md) y la guía de la tarea. Comprueba el código actual y las instrucciones específicas de la carpeta.
2. Identifica qué cambia para el usuario, qué recurso es dueño de los datos y qué otras pantallas consumen el componente. Para un cambio local empieza por la página o el servicio del recurso.
3. Sigue el recorrido de una funcionalidad existente. Consulta la documentación de la versión instalada antes de usar una API de Laravel Go.
4. Añade o ajusta pruebas del comportamiento afectado. Si cambia el contrato, actualiza también esta guía, los ejemplos y sus enlaces en el mismo cambio.
