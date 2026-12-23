# Asignaciones laborales · plan y seguimiento

[Reglas](asignaciones.md) · Las casillas marcadas indican trabajo realizado. La aplicación de migraciones locales corresponde al responsable del proyecto.

## Comparación inicial con PHP

- [x] Revisar Modules/Organizacion, rutas, vistas y formulario lateral. PHP abre la gestión desde asignaciones, perfil e historial del empleado y puestos/{puesto}/asignar. Incluye vista previa de puestos, ficha del puesto, personal de sede, organigrama y acceso de empleado.
- [x] Identificar el punto de partida en Go. Catálogos, puestos, empleados y navegación al historial existen. Faltaban persistencia, ocupantes reales y acciones. La numeración de puestos ya tiene vista previa en el cliente.
- [x] Documentar las reglas acordadas que amplían PHP.

## Ejecución

- [x] Vinculaciones laborales, retiro y reingreso.
- [x] Asignaciones, integridad temporal y principal obligatoria.
- [x] Alta, edición, finalización, anulación y cambio de principal.
- [x] Traslado, reversión y auditoría.
- [x] Integrar historial, listado, filtros, empleados y puestos.
- [x] Personal de sede con indicadores y vacantes. Ficha individual del puesto con información general, ocupación, jerarquía e historial.
- [x] Apoyos entre empresas por horas, ausencias y encargos.
- [x] Supervisión provisional y organigrama actual. La tarjeta de Organización permanece visible sin enlace por decisión del usuario.
- [x] Pruebas HTTP, componentes, compilación y revisión.
- [x] Migración local ejecutada por el responsable. Las cinco tablas figuran aplicadas en el lote 11.

## Posterior

- [ ] Acceso de empleado, empleado_acceso_eventos y permisos por alcance.
- [ ] Posventa, turnos y órdenes. Aprobaciones y RR. HH. cuando se soliciten.

## Diferencias respecto a PHP y pruebas

- [x] Empleados → Ver abre la ficha por General. Asignaciones → Ver historial abre la misma ficha por Asignaciones laborales. Movimientos separa los apoyos, encargos y ausencias. Puestos → Ver abre una pestaña propia.
- [x] Comprobar en PostgreSQL la doble vinculación, doble ocupación, cierre que dejaría secundarias sin principal, reserva futura, cambio temporal de principal, traslado y reversión con origen ocupado.
- [x] Comprobar apoyo entre empresas, movimientos contiguos, ausencia incompatible, cancelación, asignación de otro empleado, edición desactualizada, retiro y reingreso.
- [x] Probar la selección inicial de empresa y puesto, la exclusión de plazas reservadas, los filtros habilitados y la navegación.
- [x] Mostrar los eventos del puesto y sus ocupantes en pestañas independientes de la ficha. Empresas enlaza a puestos y personal según cobertura. El formulario de asignaciones incluye filtros y supervisor actual.
- [x] Mostrar Acceso al sistema como vista previa sin envío ni consulta de cuentas. Editar cargo informa que la consulta de roles está pendiente.
- [ ] Integrar roles predeterminados del cargo, permisos de lectura y escritura, visibilidad de tarjetas, alcance por empresa, sede y empleado. En PHP se resuelven con políticas y AccesoPorAlcance.
- [ ] Definir si se bloquea la cuenta al retirar la vinculación o al desactivar el perfil. En PHP se llama a bloquearPorBaja al desactivar. En Go ambos pasos son independientes y ninguno modifica la cuenta.
- [x] Reproducir y corregir tres fallos de reutilización de pestañas. Consultar la [auditoría de Organización](auditoria-organizacion.md).
- [x] Probar la contención de vinculaciones, asignaciones y ausencias desde dos conexiones PostgreSQL independientes y la recuperación después de revertir la transacción.
- [ ] Probar dos escrituras que compitan por confirmar la misma plaza libre y verificar el resultado persistido.
- [ ] Verificar el recorrido completo en una sesión autenticada de navegador.
- [x] Alinear la fecha efectiva al editar la temporalidad de periodos que comienzan hoy o después.
- [x] Bloquear bajas con personal vigente, apoyos o reservas futuras y permitir la baja con historial cerrado.
- [x] Identificar homónimos por ID y validar los errores por acción y campo.
- [ ] Antes de abrir a más perfiles, delimitar acceso a los motivos de ausencia y a las operaciones laborales. Actualmente se aplica la autenticación general del módulo.
