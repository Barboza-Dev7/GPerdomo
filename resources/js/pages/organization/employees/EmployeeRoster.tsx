import type { ReactNode } from 'react';
import type { Employee } from './types';
import StatusBadge from '../../../components/Tables/StatusBadge';
import TableLogo from '../../../components/Tables/TableLogo';
import EmptyState from '../../../components/Tables/EmptyState';
import TableContainer from '../../../components/Tables/TableContainer';
import TableFooter from '../../../components/Tables/TableFooter';
import SummaryCards from '../../../components/UI/SummaryCards';

export function EmployeeSummary({ employees }: { employees: Employee[] }) {
    const assigned = employees.filter((employee) => employee.current_assignments > 0).length;
    return (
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
    );
}

interface Props {
    employees: Employee[];
    total: number;
    toolbar: ReactNode;
    action: (employee: Employee) => ReactNode;
}

export function EmployeeTable({ employees, total, toolbar, action }: Props) {
    return (
        <TableContainer
            label="Listado de empleados"
            toolbar={toolbar}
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
            footer={<TableFooter visible={employees.length} total={total} singular="empleado" plural="empleados" />}
        >
            {employees.map((employee) => (
                <tr key={employee.id}>
                    <th scope="row" className="pl-[0.6em]">
                        <div className="flex items-center gap-[0.7em]">
                            <TableLogo key={employee.photo_version} src={employee.photo_url ?? undefined} icon="user" />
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
                    <td>{action(employee)}</td>
                </tr>
            ))}
            {!employees.length && (
                <EmptyState
                    columns={7}
                    icon="team"
                    message={
                        total ? 'No se encontraron empleados con estos filtros.' : 'Aún no hay empleados registrados.'
                    }
                />
            )}
        </TableContainer>
    );
}
