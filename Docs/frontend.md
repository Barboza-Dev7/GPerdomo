# Frontend · React, Inertia y Tailwind

[Índice](README.md) · [Añadir una pantalla](modulos.md) · [Ejemplo de recurso](recetas.md)

## Cómo se abre una vista

1. [app.html](../resources/views/app.html) contiene la raíz HTML y las entradas de Vite. [app.tsx](../resources/js/app.tsx) carga el CSS e inicia Inertia.
2. El handler entrega un nombre como `organization/brands/Index` y sus props. La página está en [pages/organization/brands/Index.tsx](../resources/js/pages/organization/brands/Index.tsx). El nombre distingue mayúsculas.
3. `Index.layout = [AppLayout]` reutiliza [el layout](../resources/js/layouts/AppLayout.tsx). Este toma `component`, `userName` y `panelKey` de Inertia.
4. [tabs.ts](../resources/js/components/Panel/tabs.ts) asocia `component` con etiqueta, URL e icono. El título usa esta entrada. Cada página del panel necesita su clave exacta.
5. [Workspace](../resources/js/components/Panel/Workspace.tsx) conserva el último componente de las pestañas abiertas y oculta los inactivos. Al cerrar una pestaña se desmonta su contenido.

### Errores de renderizado por pestaña

Cada pestaña tiene su propio [ErrorBoundary](../resources/js/components/UI/ErrorBoundary.tsx). Si React falla al mostrar una vista, solo se desmonta el contenido afectado. Los cambios locales de esa vista pueden perderse. Las demás pestañas conservan su estado.

**Reintentar** usa [useTabs](../resources/js/components/Panel/useTabs.ts) para solicitar la ruta de la pestaña a Inertia. El límite de errores se restablece cuando llega un nuevo elemento de página. Las vistas nuevas dentro de Workspace heredan esta protección. Los errores de red y HTTP siguen en el flujo de navegación y los de validación corresponden al formulario.

Ejecuta `npm run test:frontend` para verificar el aislamiento, el reintento y la conservación de un borrador en otra pestaña.

Usa `Link` de Inertia para navegar dentro de la aplicación. Una URL para una imagen privada se usa como `src` de `img`. El formulario usa `useForm` y la URL del recurso registrada en `tabs`.

## Qué componente tocar

Las rutas de esta sección parten de [resources/js/components](../resources/js/components/).

### Panel

| Archivo | Responsabilidad |
| --- | --- |
| [Sidebar](../resources/js/components/Panel/Sidebar.tsx) | Menú lateral y opciones visibles. La expansión se superpone al área de trabajo. |
| [Header](../resources/js/components/Panel/Header.tsx) | Barra superior y controles de navegación. |
| [AccountMenu](../resources/js/components/Panel/AccountMenu.tsx) | Perfil y cierre de sesión. |
| [ModuleSearch](../resources/js/components/Panel/ModuleSearch.tsx) | Buscar módulos. Para buscar filas usa `TableToolbar`. |
| [usePanelEntry](../resources/js/components/Panel/usePanelEntry.ts) | Aplica el destino de un enlace a una vista ya montada. Distingue la reactivación de una pestaña de una actualización de sus datos. |
| [TabBar](../resources/js/components/Panel/TabBar.tsx) | Barra, selección y cierre de pestañas. |
| [useTabs](../resources/js/components/Panel/useTabs.ts) | Visitas, pestaña pendiente, errores, foco y persistencia. |
| [tabs](../resources/js/components/Panel/tabs.ts) | Registro, pestañas internas, restauración y detección de borradores. |

`internal: true` permite abrir una pantalla sin agregarla al menú de módulos. Para entrar desde Organización añade un enlace en [su Index](../resources/js/pages/organization/Index.tsx). La lista de claves abiertas vive en `sessionStorage` bajo `gp:panel-tabs:<panelKey>`. La restauración incluye Dashboard y la vista activa, descarta claves desconocidas y traduce claves antiguas mediante `previousKeys`. Si renombras una página, revisa también ese mapa.

Se guardan las claves y las etiquetas de las pestañas abiertas. Al cerrar la pestaña activa, `useTabs` comprueba la clave de destino con los datos de sede, empleado o detalle del puesto. `Workspace` comunica qué página está visible mediante `PanelActive`. Puestos y Asignaciones usan la empresa de destino para reinicializar los filtros. La ficha del empleado utiliza la sección o la solicitud de alta con su puesto. Véanse las [pruebas de navegación](../tests/frontend/organization/Audit.test.tsx). Los valores locales de un formulario o filtro pueden conservarse mientras su componente siga montado, pero no se reconstruyen a partir de esas claves al recargar. `hasDraft` inspecciona formularios con `data-panel-draft`. Los modales actuales se pueden cerrar sin confirmación.

### UI y estilos

- [PageHeader](../resources/js/components/UI/PageHeader.tsx) recibe `title` y `subtitle`. Conserva la tarjeta de título común.
- [SummaryCards](../resources/js/components/UI/SummaryCards.tsx) recibe `stats`, una lista de `icon`, `label` y `value`. Usa etiquetas únicas. Calcula los datos en la página o el handler.
- [Icon](../resources/js/components/UI/Icon.tsx) define `paths` y limita `name` a sus claves. Reutiliza el icono antes de añadir otro SVG.
- [Button](../resources/js/components/UI/Button.tsx) usa `secondary` por defecto y admite `primary`. El tipo predeterminado es `button`. Para enviar un formulario indica `type="submit"`.
- [SideModal](../resources/js/components/UI/SideModal.tsx) contiene el panel derecho, fondo, transición, título en mayúsculas con sombra, botón de cierre y pie opcional. Pasa el título en escritura normal, por ejemplo `Editar marca`.

Los colores se definen en [app.css](../resources/css/app.css). Reutiliza `bg-primary`, `bg-surface`, `text-navy`, `text-muted`, `border-border` y `text-danger`. Elige el color por función. Si se necesita uno nuevo, decláralo en la paleta. Los tamaños del panel están en [panel.css](../resources/css/panel.css), en `.gp-panel`. Revisa `--rail`, `--rail-open`, `--bar`, `--tab-bar`, `--tab-height` y `--workspace-padding`. El encabezado y el modal comparten `.gp-header`. Comprueba ambos tras tocar las ondas.

### Forms

Los ejemplos completos son [CompanyDialog](../resources/js/pages/organization/companies/CompanyDialog.tsx) y [BrandDialog](../resources/js/pages/organization/brands/BrandDialog.tsx).

| Archivo | Cómo se usa |
| --- | --- |
| [TextField](../resources/js/components/Forms/TextField.tsx) | Exportación predeterminada para texto. `TextArea`, `FieldLabel` y `FieldError` son exportaciones con nombre del mismo archivo. Pasa `label`, `name`, `value`, `onChange` y `error`. |
| [Switch](../resources/js/components/Forms/Switch.tsx) | Usa `checked` booleano. `onChange` recibe el valor booleano. |
| [PhotoUpload](../resources/js/components/Forms/PhotoUpload.tsx) | Selector compartido de fotos y logos. Recibe `options`, la URL actual y el estado del formulario. `onBusy` bloquea el envío, `onError` informa el fallo y `onChange` entrega el WebP o la instrucción de retirar la foto. |
| [LogoUpload](../resources/js/components/Forms/LogoUpload.tsx) | Configura `PhotoUpload` para Empresas y Marcas con recorte 1:1, máximo 1024 × 1024 px y calidad inicial del 90 %. Al guardar solo se envía el WebP. |
| [LocationSelect](../resources/js/components/Forms/LocationSelect.tsx) | Recibe `department`, `city`, `errors` y `onChange`. Al cambiar de departamento limpia la ciudad. |
| [FormActions](../resources/js/components/Forms/FormActions.tsx) | Recibe `formId`, `onCancel`, `processing` y `submitLabel`. El ID enlaza el botón del pie con el formulario interior. |

**Patrón del diálogo.** La página mantiene el registro seleccionado y una clave de apertura. Cambiar la clave crea un formulario nuevo incluso al elegir dos veces la misma fila. El diálogo inicializa `useForm` con los datos actuales o valores vacíos. Usa `?? true` para preservar un estado inactivo. Abre el elemento nativo mediante `ref.current?.showModal()` al montar.

```tsx
<TextField
    label="Nombre"
    name="name"
    value={data.name}
    required
    maxLength={100}
    onChange={(event) => setData('name', event.target.value.toUpperCase())}
    error={errors.name}
/>
```

El formulario previene el envío HTML, comprueba `processing` y usa `post` o `put`. Mantén `preserveScroll: true`. Cierra en `onSuccess` y muestra el aviso con `recentlySuccessful`. Los errores corresponden a las claves de entrada. Un archivo nuevo se pasa como `File`, la URL anterior se utiliza solo para previsualizar.

### Recorte de imágenes en Empresas, Marcas y Sedes

La opción `cropRatio` (1:1 en logos y 16:9 en Sedes) activa [ImageCropper](../resources/js/components/Forms/ImageCropper.tsx). El usuario mueve el marco con el ratón o las flechas y ajusta el zoom. [crop.ts](../resources/js/services/images/crop.ts) calcula las coordenadas en píxeles del original y limita el marco a sus bordes. La vista previa y el Worker usan el mismo cálculo de salida.

**Cancelar** conserva la selección anterior. **Ajustar recorte** reutiliza el original local mientras el formulario está abierto. Al guardar se envía únicamente el WebP final. Para recuperar zonas descartadas después de guardar, vuelve a seleccionar el archivo original. Otros recursos pueden omitir `cropRatio` para optimizar sin editor.

[El listado](../resources/js/pages/organization/branches/Index.tsx) abre [BranchDialog](../resources/js/pages/organization/branches/BranchDialog.tsx) con `companies` y, al editar, la fila `branch`. La carga diferida del diálogo incluye el catálogo local. Al crear se usa POST y al editar PUT a la URL del listado seguida de `/ID`. El formulario muestra la foto existente mediante `photo_url`. Consulta [cómo descartar o quitar una foto](acceso-y-archivos.md#foto-de-sede).

La [utilidad de optimización](../resources/js/services/images/optimize.ts) inicia un Worker por selección. Al cerrar el modal se cancela el procesamiento. La vista previa muestra las dimensiones y los pesos antes y después. Para reutilizarla, define [ImageOptions](../resources/js/services/images/types.ts) en el nuevo recurso y ajusta los límites del servidor. El navegador debe admitir Web Workers, OffscreenCanvas y codificación WebP.

Para reutilizar los desplegables, inicializa `department` y `city` con los nombres guardados o con cadenas vacías. Actualiza ambos campos en una sola operación.

```tsx
<LocationSelect
    department={data.department}
    city={data.city}
    errors={errors}
    onChange={(department, city) => {
        clearErrors('department', 'city');
        setData({ ...data, department, city });
    }}
/>
```

El buscador ignora tildes y mayúsculas. El texto escrito filtra la lista. Selecciona con el ratón o con las flechas y Enter. Esc cierra la lista. La ciudad se habilita al elegir el departamento. El formulario envía los nombres del [catálogo compartido](arquitectura.md#ubicaciones-y-fotos-de-sedes).

### Tables

[Empresas](../resources/js/pages/organization/companies/Index.tsx), [Marcas](../resources/js/pages/organization/brands/Index.tsx) y [Sedes](../resources/js/pages/organization/branches/Index.tsx) muestran tablas de ancho completo. En Empresas y Sedes, los botones «Nueva empresa» y «Nueva sede» están en la tarjeta del título. Ambas tablas se muestran sin barra de herramientas.

1. [TableContainer](../resources/js/components/Tables/TableContainer.tsx) recibe `label`, `toolbar`, `header`, `footer` y opcionalmente `fixed`. Ya crea `table`, `thead`, la fila del encabezado y `tbody`. Pasa celdas `th` como encabezado y filas `tr` como contenido. Cada fila usa el ID estable como clave.
2. [TableToolbar](../resources/js/components/Tables/TableToolbar.tsx) recibe `resource`, `onCreate` y opcionalmente `filters`. Sin filtros muestra la búsqueda y el estado deshabilitados. Marcas proporciona `input`, `status`, `onStatus` y `onSearch`. La página filtra el arreglo y decide cuándo reiniciar la búsqueda.
3. [TableLogo](../resources/js/components/Tables/TableLogo.tsx) recibe `src` e `icon` de respaldo. Empresas y Marcas muestran logos cuadrados con `object-contain`. En [Sedes](../resources/js/pages/organization/branches/Index.tsx), `landscape` muestra `branch.photo_url` en una miniatura 16:9 con `object-cover` a la misma altura que los logos. Si falta la foto, el icono de ubicación ocupa el mismo espacio.
4. [StatusBadge](../resources/js/components/Tables/StatusBadge.tsx) recibe `active`. [EditButton](../resources/js/components/Tables/EditButton.tsx) recibe `name` y `onClick`. La página decide qué fila abrir.
5. [EmptyState](../resources/js/components/Tables/EmptyState.tsx) recibe `columns`, `icon` y `message`. Ajusta el número de columnas si cambia la tabla. Distingue entre catálogo vacío y búsqueda sin coincidencias.
6. [TableFooter](../resources/js/components/Tables/TableFooter.tsx) recibe `visible`, `total`, `singular` y `plural`. Actualmente muestra un intervalo que empieza en 1. Si implementas paginación real, añade el desplazamiento y los metadatos del servidor.

## Asignaciones laborales

[Asignaciones](../resources/js/pages/organization/assignments/Index.tsx) y Empleados comparten [indicadores y tabla](../resources/js/pages/organization/employees/EmployeeRoster.tsx). Se busca por nombre o documento y se filtra por cantidad de asignaciones vigentes. Los indicadores representan el total sin filtrar. Ver historial abre una pestaña independiente con la clave `organization/assignments/History:{id}`. Nueva asignación permite elegir empleado y registrar la vinculación si falta. El historial centraliza las acciones. Consulta el [diseño funcional](asignaciones.md).

## Empleados

Las tarjetas de Organización abren [Empleados](../resources/js/pages/organization/employees/Index.tsx). El [formulario](../resources/js/pages/organization/employees/EmployeeDialog.tsx) usa PhotoUpload para recortar en 1:1 y optimizar la foto opcional a WebP de hasta 1024 × 1024 px y 2 MB. El [servidor](../modules/organization/requests/employees/save.go) comprueba el archivo y normaliza nombres y correo. La tabla muestra una foto privada o el icono de usuario. Los filtros incluyen la cobertura de todas las plazas vigentes. Ver abre la ficha por General. Las otras secciones son Asignaciones laborales, Movimientos y Acceso al sistema. Esta última es solo una vista previa.

Editar solicita los datos personales de un solo empleado mediante [la ruta de edición](../modules/organization/handlers/employees/edit.go) y abre el mismo formulario. Al guardar se puede conservar, reemplazar o quitar la foto. [La actualización](../modules/organization/services/employees/update.go) conserva el archivo anterior si falla la escritura.

## Puestos

[Puestos organizacionales](../resources/js/pages/organization/positions/Index.tsx) recibe el catálogo de puestos, empresas, sedes, cargos y áreas habilitadas por sede. El [modal](../resources/js/pages/organization/positions/PositionDialog.tsx) permite crear de 1 a 100 plazas o editar una sola. La vista previa omite los números utilizados en la misma ubicación base. El [servicio](../modules/organization/services/positions/save.go) vuelve a calcular la lista antes de guardar el lote y su auditoría en una transacción.

La empresa y sede base indican la ubicación. La cobertura determina qué puede supervisar cada puesto. En una empresa cubierta, omitir las sedes incluye todas las actuales y futuras. Todo el grupo incluye también empresas futuras. La [validación](../modules/organization/services/positions/validation.go) comprueba que el superior cubra a sus subordinados y que no haya ciclos. El listado muestra ocupación real. Ver abre [la ficha del puesto](../resources/js/pages/organization/positions/Show.tsx) en una pestaña por ID. Asignar permite consultar reservas y elegir empleado.

## Cargos

La tarjeta Cargos abre [el catálogo](../resources/js/pages/organization/jobtitles/Index.tsx) en la pestaña interna `organization/jobtitles/Index`. El [listado](../modules/organization/handlers/jobtitles/index.go) entrega `jobTitles` y `areas` con departamentos. Los indicadores cuentan el catálogo completo. El buscador y los filtros de área y estado se aplican en el cliente.

[Nuevo cargo y Editar](../resources/js/pages/organization/jobtitles/JobTitleDialog.tsx) comparten un modal lateral. Cambiar de área limpia el departamento opcional. Las opciones inactivas se identifican y siguen disponibles en el catálogo. La [validación](../modules/organization/requests/jobtitles/save.go) comprueba la pertenencia, normaliza el nombre y da formato a la descripción. La [migración](../modules/organization/database/migrations/2026_12_22_120000_create_cargos_table.go) impide duplicar nombres en la misma área y departamento, incluso sin departamento.

## Áreas y departamentos

[Áreas](../resources/js/pages/organization/areas/Index.tsx) filtra por nombre sin distinguir tildes ni mayúsculas. El botón Buscar selecciona la primera coincidencia. [AreaDialog](../resources/js/pages/organization/areas/AreaDialog.tsx) usa el mismo panel para crear y editar. Al guardar se limpia la búsqueda y se selecciona el registro guardado. Los indicadores incluyen todas las áreas.

[DepartmentDialog](../resources/js/pages/organization/areas/DepartmentDialog.tsx) muestra el área en modo de solo lectura y permite crear o editar un departamento. Al guardar se mantienen la búsqueda y la selección. El indicador global y los contadores por área incluyen los departamentos inactivos. Desactivar el área conserva el estado individual de sus departamentos.

## Ficha de sede

El enlace Ver abre [Show](../resources/js/pages/organization/branches/Show.tsx). En [tabs.ts](../resources/js/components/Panel/tabs.ts), `branchTab(id)` distingue las instancias de `organization/branches/Show` con el ID de cada sede. `tabInfo` reconstruye la URL a partir del ID. La etiqueta se actualiza al visitar la ficha y se conserva por sesión del panel. [BranchTabs](../resources/js/pages/organization/branches/BranchTabs.tsx) permite alternar General, Configuración y Personal en una misma ficha. [BranchGeneral](../resources/js/pages/organization/branches/BranchGeneral.tsx) muestra la fecha en horario colombiano. El modal de edición es el mismo del listado.

[BranchSettings](../resources/js/pages/organization/branches/BranchSettings.tsx) muestra los interruptores disponibles y mantiene bloqueados los vínculos con catálogos inactivos. El resumen muestra la selección efectiva antes de guardar. Descartar cambios recupera los valores recibidos. La navegación de Inertia y la recarga advierten si hay cambios pendientes.
