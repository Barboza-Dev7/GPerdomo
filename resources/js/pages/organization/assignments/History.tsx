import { Link } from '@inertiajs/react';
import { tabs } from '../../../components/Panel/tabs';
import TableLogo from '../../../components/Tables/TableLogo';
import StatusBadge from '../../../components/Tables/StatusBadge';
import EmptyState from '../../../components/Tables/EmptyState';
import TableContainer from '../../../components/Tables/TableContainer';
import TableFooter from '../../../components/Tables/TableFooter';
import PageHeader from '../../../components/UI/PageHeader';
import AppLayout from '../../../layouts/AppLayout';
import type { Employee } from '../employees/types';

export default function History({ employee }: { employee: Employee }) {
    return (
        <div className="space-y-[1.25em] text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader
                title="Historial laboral"
                subtitle="Consulta los periodos y puestos del empleado."
                action={
                    <Link
                        href={tabs['organization/assignments/Index'].url}
                        className="rounded-xl border border-border bg-surface px-5 py-3 text-[0.9em] font-bold hover:bg-background"
                    >
                        Volver a asignaciones
                    </Link>
                }
            />
            <div className="flex flex-wrap items-center gap-4 rounded-[1em] border border-border/60 bg-surface px-[1.55em] py-[1em] shadow-md shadow-navy/8">
                <TableLogo src={employee.photo_url ?? undefined} icon="user" />
                <div className="flex-1">
                    <h2 className="font-bold wrap-anywhere">{employee.name}</h2>
                    <p className="text-sm text-muted">Documento {employee.document_number}</p>
                </div>
                <StatusBadge active={employee.active} gender="masculine" />
            </div>
            <TableContainer
                label="Historial de asignaciones"
                header={
                    <>
                        <th scope="col" className="rounded-l-lg">
                            Puesto y cargo
                        </th>
                        <th scope="col">Empresa y sede</th>
                        <th scope="col">Tipo</th>
                        <th scope="col">Inicio</th>
                        <th scope="col">Fin</th>
                        <th scope="col" className="rounded-r-lg">
                            Estado
                        </th>
                    </>
                }
                footer={<TableFooter visible={0} total={0} singular="asignación" plural="asignaciones" />}
            >
                <EmptyState
                    columns={6}
                    icon="briefcase"
                    message="Aún no hay asignaciones registradas para este empleado."
                />
            </TableContainer>
        </div>
    );
}
History.layout = [AppLayout];
