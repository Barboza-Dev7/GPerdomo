import { EmployeeSummary, EmployeeTable } from './EmployeeRoster';
import { lazy, Suspense, useState } from 'react';
import EditButton from '../../../components/Tables/EditButton';
import { tabs } from '../../../components/Panel/tabs';
import type { Employee, EmployeeDetails } from './types';
import Button from '../../../components/UI/Button';
import Icon from '../../../components/UI/Icon';
import PageHeader from '../../../components/UI/PageHeader';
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
            <EmployeeSummary employees={employees} />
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
            <EmployeeTable
                employees={employees}
                total={employees.length}
                toolbar={<EmployeeFilters />}
                action={(employee) => <EditButton name={employee.name} onClick={() => void edit(employee.id)} />}
            />
            {dialog.key > 0 && (
                <Suspense fallback={null}>
                    <EmployeeDialog key={dialog.key} employee={dialog.employee} />
                </Suspense>
            )}
        </div>
    );
}

Index.layout = [AppLayout];
