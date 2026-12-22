import { lazy, Suspense, useState } from 'react';
import EditButton from '../../../components/Tables/EditButton';
import { tabs } from '../../../components/Panel/tabs';
import type { Employee, EmployeeDetails } from './types';
import StatusBadge from '../../../components/Tables/StatusBadge';
import TableLogo from '../../../components/Tables/TableLogo';
import EmptyState from '../../../components/Tables/EmptyState';
import TableContainer from '../../../components/Tables/TableContainer';
import TableFooter from '../../../components/Tables/TableFooter';
import Button from '../../../components/UI/Button';
import Icon from '../../../components/UI/Icon';
import PageHeader from '../../../components/UI/PageHeader';
import SummaryCards from '../../../components/UI/SummaryCards';
import AppLayout from '../../../layouts/AppLayout';

const control = 'h-[2.8em] rounded-[0.75em] border border-border bg-surface px-[0.8em]';

function EmployeeFilters() {
    return (
        <fieldset
            disabled
            aria-label="Filtros de empleados"
            className="mb-[1.8em] min-w-0 space-y-[0.9em] text-[0.84em]"
        >
            <label className={`${control} flex items-center gap-[0.7em]`}>
                <Icon name="search" className="size-[1.25em] shrink-0" />
                <input
                    type="search"
                    aria-label="Buscar empleado"
                    placeholder="Buscar empleado..."
                    className="min-w-0 flex-1 placeholder:text-muted"
                />
            </label>
            <div className="flex flex-wrap gap-[0.7em]">
                {['Empresa', 'Sede', 'Área', 'Departamento', 'Cargo', 'Puesto', 'Todos los estados'].map((label) => (
                    <select key={label} aria-label={label} className={`${control} min-w-[8em] max-w-full flex-auto`}>
                        <option value="">{label}</option>
                    </select>
                ))}
                <button type="button" className={control}>
                    Filtrar
                </button>
            </div>
        </fieldset>
    );
}

const EmployeeDialog = lazy(() => import('./EmployeeDialog'));

export default function Index({ employees }: { employees: Employee[] }) {
    const [dialog, setDialog] = useState<{ key: number; employee?: EmployeeDetails }>({ key: 0 });
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState(false);
    function open(employee?: EmployeeDetails) {
        setLoadError(false);
        setDialog((previous) => ({ key: previous.key + 1, employee }));
    }
    async function edit(id: number) {
        if (loading) return;
        setLoading(true);
        setLoadError(false);
        try {
            const response = await fetch(tabs['organization/employees/Index'].url + '/' + id + '/editar', {
                headers: { Accept: 'application/json' },
            });
            if (!response.ok) throw new Error();
            const employee: EmployeeDetails = await response.json();
            if (employee.id !== id) throw new Error();
            open(employee);
        } catch {
            setLoadError(true);
        } finally {
            setLoading(false);
        }
    }
    const assigned = employees.filter((employee) => employee.current_assignments > 0).length;
    return (
        <div className="@container text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader
                title="Empleados"
                subtitle="Consulta los puestos que ocupa cada empleado y su historial laboral."
                action={
                    <Button
                        variant="primary"
                        disabled={loading}
                        onClick={() => open()}
                        className="flex items-center gap-2 text-[0.9em] font-bold"
                    >
                        <Icon name="plus" className="size-[1.25em]" />
                        Nuevo empleado
                    </Button>
                }
            />
            <div className="contents [&>dl]:grid-flow-row [&>dl]:grid-cols-1 @lg:[&>dl]:grid-cols-2 @5xl:[&>dl]:grid-cols-4">
                <SummaryCards
                    stats={[
                        { icon: 'team', label: 'Empleados', value: employees.length },
                        { icon: 'briefcase', label: 'Con asignación vigente', value: assigned },
                        { icon: 'user', label: 'Sin asignación vigente', value: employees.length - assigned },
                        {
                            icon: 'hierarchy',
                            label: 'Con varias asignaciones',
                            value: employees.filter((employee) => employee.current_assignments > 1).length,
                        },
                    ]}
                />
            </div>
            {loading && (
                <p role="status" className="mb-3 text-muted">
                    Cargando empleado…
                </p>
            )}
            {loadError && (
                <p role="alert" className="mb-3 text-danger">
                    No se pudo cargar el empleado. Vuelve a intentarlo.
                </p>
            )}
            <TableContainer
                label="Listado de empleados"
                toolbar={<EmployeeFilters />}
                header={
                    <>
                        <th scope="col" className="w-1/4 rounded-l-lg">
                            Empleado
                        </th>
                        <th scope="col" className="w-[15%]">
                            Número de documento
                        </th>
                        <th scope="col" className="w-[22%]">
                            Puesto y cargo
                        </th>
                        <th scope="col" className="whitespace-nowrap">
                            Empresa y sede
                        </th>
                        <th scope="col">Vigentes</th>
                        <th scope="col">Estado</th>
                        <th scope="col" className="rounded-r-lg">
                            Acción
                        </th>
                    </>
                }
                footer={
                    <TableFooter
                        visible={employees.length}
                        total={employees.length}
                        singular="empleado"
                        plural="empleados"
                    />
                }
            >
                {employees.map((employee) => (
                    <tr key={employee.id}>
                        <th scope="row" className="pl-[0.6em]">
                            <div className="flex items-center gap-[0.7em]">
                                <TableLogo
                                    key={employee.photo_version}
                                    src={employee.photo_url ?? undefined}
                                    icon="user"
                                />
                                <span className="wrap-anywhere">{employee.name}</span>
                            </div>
                        </th>
                        <td className="wrap-anywhere tabular-nums">{employee.document_number}</td>
                        <td className="wrap-anywhere">
                            <div className="font-bold">{employee.position ?? 'Sin asignación vigente'}</div>
                            {employee.job_title && (
                                <div className="mt-1 text-muted">
                                    {employee.job_title}
                                    {employee.primary && ' · Principal'}
                                </div>
                            )}
                        </td>
                        <td className="wrap-anywhere">
                            <div className="font-bold">{employee.company ?? '—'}</div>
                            <div className="mt-1 text-muted">{employee.branch}</div>
                        </td>
                        <td>{employee.current_assignments}</td>
                        <td>
                            <StatusBadge active={employee.active} gender="masculine" />
                        </td>
                        <td>
                            <EditButton name={employee.name} onClick={() => void edit(employee.id)} />
                        </td>
                    </tr>
                ))}
                {!employees.length && (
                    <EmptyState columns={7} icon="team" message="Aún no hay empleados registrados." />
                )}
            </TableContainer>
            {dialog.key > 0 && (
                <Suspense fallback={null}>
                    <EmployeeDialog key={dialog.key} employee={dialog.employee} />
                </Suspense>
            )}
        </div>
    );
}

Index.layout = [AppLayout];
