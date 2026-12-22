import { Link } from '@inertiajs/react';
import { positionTab, tabInfo, historyTab } from '../../../components/Panel/tabs';
import SummaryCards from '../../../components/UI/SummaryCards';
import TableContainer from '../../../components/Tables/TableContainer';
import EmptyState from '../../../components/Tables/EmptyState';
import TableFooter from '../../../components/Tables/TableFooter';

export interface Staff {
    id: number;
    employee: number;
    name: string;
    position: string;
    title: string;
    status: string;
    base: boolean;
    covered: boolean;
}
export default function BranchStaff({ staff }: { staff: Staff[] }) {
    const positions = staff.filter((p) => p.covered || p.base);
    const occupied = positions.filter((p) => p.employee);
    const people = (rows: Staff[]) => new Set(rows.map((r) => r.employee)).size;
    return (
        <>
            <div className="contents [&>dl]:grid-cols-1 @lg:[&>dl]:grid-cols-2 @5xl:[&>dl]:grid-cols-5">
                <SummaryCards
                    stats={[
                        { icon: 'team', label: 'Personas con cobertura', value: people(occupied) },
                        { icon: 'pin', label: 'Con sede base aquí', value: people(occupied.filter((p) => p.base)) },
                        { icon: 'hierarchy', label: 'Puestos activos', value: positions.length },
                        { icon: 'briefcase', label: 'Ocupados', value: occupied.length },
                        { icon: 'info', label: 'Vacantes', value: positions.length - occupied.length },
                    ]}
                />
            </div>
            <TableContainer
                label="Personal y puestos de la sede"
                header={
                    <>
                        <th>Puesto y cargo</th>
                        <th>Ocupante</th>
                        <th>Sede base aquí</th>
                        <th>Estado</th>
                    </>
                }
                footer={
                    <TableFooter visible={staff.length} total={staff.length} singular="registro" plural="registros" />
                }
            >
                {staff.map((s) => (
                    <tr key={s.id}>
                        <th scope="row">
                            <Link className="hover:text-link hover:underline" href={tabInfo(positionTab(s.id)).url}>
                                {s.position}
                            </Link>
                            <div className="font-normal text-muted">{s.title}</div>
                        </th>
                        <td>
                            {s.employee ? (
                                <Link
                                    className="text-link hover:underline"
                                    href={tabInfo(historyTab(s.employee)).url + '?seccion=general'}
                                >
                                    {s.name}
                                </Link>
                            ) : (
                                '—'
                            )}
                        </td>
                        <td>{s.base ? 'Sí' : 'No'}</td>
                        <td>
                            <span className="rounded-lg bg-primary-soft px-3 py-1 text-sm text-link">{s.status}</span>
                        </td>
                    </tr>
                ))}
                {!staff.length && (
                    <EmptyState columns={4} icon="team" message="Sin puestos activos ni apoyos en esta sede." />
                )}
            </TableContainer>
        </>
    );
}
