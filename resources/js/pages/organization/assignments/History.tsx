import { usePanelEntry } from '../../../components/Panel/usePanelEntry';
import { DetailSections, panel, Properties } from '../DetailSections';
import AccessPreview from '../employees/AccessPreview';
import { positionTab, tabInfo } from '../../../components/Panel/tabs';
import type { Node } from '../positions/types';
import { useState } from 'react';
import Button from '../../../components/UI/Button';
import AssignmentDialog from './AssignmentDialog';
import { actions, status, type Dialog, type HistoryData, type Period } from './types';
import type { Catalog } from '../positions/types';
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

interface Props {
    employee: Employee;
    history: HistoryData;
    catalog: Catalog;
    section?: string;
    profile?: {
        document_type: string;
        first_names: string;
        last_names: string;
        phone: string | null;
        email: string | null;
    };
    nodes?: Node[];
    create?: boolean;
    position?: number;
}
const small = 'rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-primary-soft hover:text-link';
export default function History(props: Props) {
    const target = props.create ? 'new-' + (props.position ?? 0) : (props.section ?? '');
    const key = usePanelEntry(target);
    return <EmployeeProfile key={key} {...props} />;
}
function EmployeeProfile({ employee, history, catalog, create, position, section, profile, nodes = [] }: Props) {
    const [current, setCurrent] = useState(section === 'general' && !create ? 'General' : 'Asignaciones laborales');
    const fromEmployees = section === 'general';
    const { jobs, periods, movements, today } = history;
    const employed = jobs.some((j) => !j.end);
    const [dialog, open] = useState<Dialog | null>(
        create && employee.active ? { action: employed ? 'asignaciones' : 'vinculaciones', position } : null,
    );
    const button = (action: Dialog['action'], period?: Period) => (
        <button className={small} key={action} onClick={() => open({ action, period })}>
            {actions[action]}
        </button>
    );
    const active = employee.active && employed;

    return (
        <div className="space-y-[1.25em] text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader
                title={employee.name}
                subtitle="Perfil del empleado y trayectoria laboral."
                action={
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href={
                                tabs[fromEmployees ? 'organization/employees/Index' : 'organization/assignments/Index']
                                    .url
                            }
                            className="rounded-xl border border-border bg-surface px-5 py-3 text-[0.9em] font-bold hover:bg-background"
                        >
                            {fromEmployees ? 'Volver a empleados' : 'Volver a asignaciones'}
                        </Link>
                        {employee.active && current === 'Asignaciones laborales' && (
                            <Button
                                variant="primary"
                                onClick={() => open({ action: employed ? 'asignaciones' : 'vinculaciones', position })}
                            >
                                {employed ? 'Nueva asignación' : 'Nueva vinculación'}
                            </Button>
                        )}
                    </div>
                }
            />
            <div className="flex flex-wrap items-center gap-4 rounded-[1em] border border-border/60 bg-surface px-[1.55em] py-[1em] shadow-md shadow-navy/8">
                <TableLogo src={employee.photo_url ?? undefined} icon="user" />
                <div className="flex-1">
                    <h2 className="font-bold">
                        {profile?.document_type} · {employee.document_number}
                    </h2>
                    <p className="text-sm text-muted">
                        {jobs.find((j) => !j.end)?.company ?? 'Sin vinculación vigente'}
                    </p>
                </div>
                <StatusBadge active={employee.active} gender="masculine" />
            </div>
            <DetailSections
                sections={['General', 'Asignaciones laborales', 'Movimientos', 'Acceso al sistema']}
                current={current}
                select={setCurrent}
            />
            {current === 'General' && (
                <section className={panel}>
                    <h2 className="mb-5 font-bold">Información general</h2>
                    <Properties
                        values={{
                            Nombres: profile?.first_names,
                            Apellidos: profile?.last_names,
                            'Tipo de documento': profile?.document_type,
                            'Número de documento': employee.document_number,
                            Teléfono: profile?.phone,
                            'Correo electrónico': profile?.email,
                        }}
                    />
                </section>
            )}
            {current === 'Acceso al sistema' && <AccessPreview />}
            {current === 'Asignaciones laborales' && (
                <>
                    <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
                        <div className="flex flex-wrap items-center gap-3">
                            <h2 className="mr-auto font-bold">Vinculaciones laborales</h2>
                            {active && button('retiros')}
                        </div>
                        {jobs.map((j) => (
                            <p key={j.id} className="mt-3 text-sm">
                                <strong>{j.company}</strong> · Ingreso {j.start} ·{' '}
                                {j.end ? 'Retiro ' + j.end + ' · ' + j.reason : 'Vigente'}
                            </p>
                        ))}
                        {!employed && (
                            <p className="mt-2 text-sm text-muted">
                                Sin vinculación vigente. Registra la empresa contratante antes de asignar un puesto.
                            </p>
                        )}
                    </section>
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
                                    Estado y acciones
                                </th>
                            </>
                        }
                        footer={
                            <TableFooter
                                visible={periods.length}
                                total={periods.length}
                                singular="asignación"
                                plural="asignaciones"
                            />
                        }
                    >
                        {periods.map((a) => {
                            const p = catalog.positions.find((p) => p.id === a.position);
                            const state = status(a, today);
                            return (
                                <tr key={a.id}>
                                    <th scope="row">
                                        <Link
                                            className="hover:text-link hover:underline"
                                            href={tabInfo(positionTab(a.position)).url}
                                        >
                                            {p?.name}
                                        </Link>
                                        <div className="font-normal text-muted">{a.title}</div>
                                        {state === 'Vigente' && (
                                            <div className="mt-1 text-xs font-normal text-muted">
                                                Superior ·{' '}
                                                {catalog.positions.find((item) => item.id === p?.parent_id)?.name ??
                                                    'Sin superior'}
                                                <br />
                                                Supervisor ·{' '}
                                                {nodes.find((n) => n.id === a.position)?.supervisor ||
                                                    'Sin supervisor disponible'}
                                            </div>
                                        )}
                                    </th>
                                    <td>
                                        {catalog.companies.find((c) => c.id === p?.company_id)?.name ??
                                            (p?.coverage === 'grupo' ? 'Todo el grupo' : 'Varias empresas')}
                                        <div className="text-muted">
                                            {catalog.branches.find((b) => b.id === p?.branch_id)?.name ?? 'Corporativo'}
                                        </div>
                                    </td>
                                    <td>
                                        {a.primary ? 'Principal' : 'Secundaria'}
                                        {a.temporary && ' · Temporal'}
                                    </td>
                                    <td>{a.start}</td>
                                    <td>{a.end || '—'}</td>
                                    <td>
                                        <strong>{state}</strong>
                                        {active && (state === 'Vigente' || state === 'Programada') && (
                                            <div className="mt-2 flex max-w-sm flex-wrap gap-1">
                                                {button('editar', a)}
                                                {!a.primary && button('principal', a)}
                                                {button('traslados', a)}
                                                {button('finalizaciones', a)}
                                                {a.start >= today &&
                                                    button(a.previous ? 'reversiones' : 'anulaciones', a)}
                                                {button('apoyos', a)}
                                                {button('encargos', a)}
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                        {!periods.length && (
                            <EmptyState
                                columns={6}
                                icon="briefcase"
                                message="Aún no hay asignaciones registradas para este empleado."
                            />
                        )}
                    </TableContainer>
                </>
            )}
            {current === 'Movimientos' && (
                <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
                    <div className="flex flex-wrap items-center gap-3">
                        <h2 className="mr-auto font-bold">Movimientos operativos</h2>
                        {active && button('ausencias')}
                    </div>
                    {!movements.length && <p className="mt-2 text-sm text-muted">Sin apoyos, encargos ni ausencias.</p>}
                    {movements.map((m) => (
                        <div
                            className="mt-3 flex flex-wrap items-center gap-3 border-t border-border pt-3 text-sm"
                            key={m.kind + m.id}
                        >
                            <div className="mr-auto">
                                <strong>
                                    {m.kind} · {m.name}
                                </strong>
                                <p>
                                    {m.start} — {m.end}
                                </p>
                                <p className="text-muted wrap-anywhere">{m.reason}</p>
                            </div>
                            {m.status}
                            {active && ['Vigente', 'Programado'].includes(m.status) && (
                                <button
                                    className={small}
                                    onClick={() => open({ action: 'cancelaciones', movement: m })}
                                >
                                    {m.status === 'Vigente' ? 'Finalizar' : 'Cancelar'}
                                </button>
                            )}
                        </div>
                    ))}
                </section>
            )}
            {dialog && (
                <AssignmentDialog
                    key={dialog.action}
                    nodes={nodes}
                    dialog={dialog}
                    catalog={catalog}
                    history={history}
                    employee={employee.id}
                    onClose={() => open(null)}
                    onSaved={() =>
                        open(dialog.action === 'vinculaciones' && create ? { action: 'asignaciones', position } : null)
                    }
                />
            )}
        </div>
    );
}
History.layout = [AppLayout];
