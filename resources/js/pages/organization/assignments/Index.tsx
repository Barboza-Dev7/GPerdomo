import { usePanelEntry } from '../../../components/Panel/usePanelEntry';
import { useScope } from '../assignments/ScopeFilters';
import type { Catalog } from '../positions/types';
import EmployeePicker from './EmployeePicker';
import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { historyTab, tabInfo } from '../../../components/Panel/tabs';
import Button from '../../../components/UI/Button';
import Icon from '../../../components/UI/Icon';
import PageHeader from '../../../components/UI/PageHeader';
import AppLayout from '../../../layouts/AppLayout';
import { EmployeeSummary, EmployeeTable } from '../employees/EmployeeRoster';
import type { Employee } from '../employees/types';

const control = 'h-[2.8em] rounded-[0.75em] border border-border bg-surface px-[0.8em]';
function normalize(value: string) {
    return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

interface Props {
    company?: number;
    employees: Employee[];
    catalog?: Catalog;
}
export default function Index(props: Props) {
    const key = usePanelEntry(props.company ? String(props.company) : '');
    return <List key={key} {...props} />;
}
function List({ employees, catalog, company }: Props) {
    const scope = useScope(catalog, company);
    const [creating, setCreating] = useState(false);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const query = normalize(search);
    const visible = employees.filter((e) => {
        if (!scope.employee(e)) return false;
        if (status === 'assigned' && !e.current_assignments) return false;
        if (status === 'unassigned' && e.current_assignments) return false;
        if (status === 'multiple' && e.current_assignments < 2) return false;
        return normalize(e.name).includes(query) || normalize(e.document_number).includes(query);
    });
    const toolbar = (
        <div
            role="search"
            aria-label="Filtros de asignaciones"
            className="mb-[1.8em] flex flex-wrap items-center gap-[0.9em] text-[0.84em]"
        >
            <label
                className={`${control} flex min-w-0 flex-[1_1_18em] items-center gap-[0.7em] focus-within:border-focus`}
            >
                <Icon name="search" className="size-[1.25em] shrink-0" />
                <input
                    type="search"
                    aria-label="Buscar por nombre o documento"
                    placeholder="Buscar por nombre o documento..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="min-w-0 flex-1 placeholder:text-muted"
                />
            </label>
            <select
                aria-label="Asignaciones vigentes"
                className={control}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
            >
                <option value="">Todos los empleados</option>
                <option value="assigned">Con asignación vigente</option>
                <option value="unassigned">Sin asignación vigente</option>
                <option value="multiple">Con varias asignaciones</option>
            </select>
            <div className="flex w-full flex-wrap gap-2">{scope.controls}</div>
        </div>
    );
    return (
        <div className="@container text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader
                title="Asignaciones laborales"
                subtitle="Consulta los puestos que ocupa cada empleado y su historial laboral."
                action={
                    <Button
                        variant="primary"
                        onClick={() => setCreating(true)}
                        className="flex items-center gap-2 text-[0.9em] font-bold disabled:cursor-default!"
                    >
                        <Icon name="plus" className="size-[1.25em]" />
                        Nueva asignación
                    </Button>
                }
            />
            {creating && <EmployeePicker employees={employees} onClose={() => setCreating(false)} />}
            <EmployeeSummary employees={employees} />
            <EmployeeTable
                employees={visible}
                total={employees.length}
                toolbar={toolbar}
                action={(employee) => (
                    <Link
                        href={tabInfo(historyTab(employee.id)).url}
                        aria-label={'Ver historial de ' + employee.name}
                        className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-2 py-1 text-[0.86em] whitespace-nowrap hover:border-primary-border hover:bg-primary-soft hover:text-link"
                    >
                        <Icon name="eye" className="size-[1em]" />
                        Ver historial
                    </Link>
                )}
            />
        </div>
    );
}
Index.layout = [AppLayout];
