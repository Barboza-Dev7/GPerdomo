import { useScope } from '../assignments/ScopeFilters';
import type { Catalog } from '../positions/types';
import { Link } from '@inertiajs/react';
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

const EmployeeDialog = lazy(() => import('./EmployeeDialog'));

export default function Index({ employees, catalog }: { employees: Employee[]; catalog?: Catalog }) {
    const scope = useScope(catalog);

    const [search, setSearch] = useState('');
    const [state, setState] = useState('');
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
                employees={employees.filter(
                    (e) =>
                        scope.employee(e) &&
                        (!state || state === (e.active ? 'Activo' : 'Inactivo')) &&
                        (e.name + ' ' + e.document_number).toLowerCase().includes(search.trim().toLowerCase()),
                )}
                total={employees.length}
                toolbar={
                    <div className="mb-6 flex flex-wrap gap-3 text-sm">
                        <label className={control + ' flex w-full items-center gap-2'}>
                            <Icon name="search" className="size-5" />
                            <input
                                type="search"
                                className="flex-1"
                                aria-label="Buscar empleado"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Buscar empleado..."
                            />
                        </label>
                        {scope.controls}
                        <select
                            className={control}
                            aria-label="Estado"
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                        >
                            <option value="">Todos los estados</option>
                            <option>Activo</option>
                            <option>Inactivo</option>
                        </select>
                    </div>
                }
                action={(employee) => (
                    <div className="flex gap-2">
                        <Link
                            className="text-link hover:underline"
                            href={
                                tabs['organization/employees/Index'].url +
                                '/' +
                                employee.id +
                                '/asignaciones?seccion=general'
                            }
                        >
                            Ver
                        </Link>
                        <EditButton name={employee.name} onClick={() => void edit(employee.id)} />
                    </div>
                )}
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
