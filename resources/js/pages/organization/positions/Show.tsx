import { Link } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../../../layouts/AppLayout';
import PageHeader from '../../../components/UI/PageHeader';
import Button from '../../../components/UI/Button';
import { historyTab, positionTab, tabInfo, tabs } from '../../../components/Panel/tabs';
import { panel, Properties, DetailSections } from '../DetailSections';
import EmployeePicker from '../assignments/EmployeePicker';
import type { Employee } from '../employees/types';
import PositionDialog from './PositionDialog';
import type { Catalog, Position, Node } from './types';

interface Occupation {
    id: number;
    employee: number;
    name: string;
    start: string;
    end: string;
    status: string;
    main: boolean;
    temporary: boolean;
}
interface Event {
    id: number;
    kind: string;
    author: string;
    reason: string;
    at: string;
    previous: string;
    parent: string;
}
interface Props {
    detail: Position;
    catalog: Catalog;
    nodes: Node[];
    occupations: Occupation[];
    events: Event[];
    employees: Employee[];
}
const titles: Record<string, string> = {
    creado: 'Creación del puesto',
    actualizado: 'Edición del puesto',
    asignaciones: 'Nueva asignación',
    editar: 'Edición de la asignación',
    principal: 'Cambio de principal',
    traslados: 'Traslado',
    reversiones: 'Reversión de traslado',
    anulaciones: 'Anulación',
    finalizaciones: 'Finalización',
    retiros: 'Retiro',
};
const link = 'font-semibold text-link hover:underline';
export default function Show({ detail, catalog, nodes, occupations, events, employees }: Props) {
    const [section, set] = useState('General');
    const [pick, choose] = useState(false);
    const [edit, open] = useState(0);
    const p = catalog.positions.find((x) => x.id === detail.id) ?? detail;
    const title = catalog.job_titles.find((t) => t.id === p.job_title_id);
    const node = nodes.find((n) => n.id === p.id);
    const parent = nodes.find((n) => n.id === p.parent_id);
    const direct = nodes.filter((n) => n.parent === p.id);
    const descendants = new Set(direct);
    for (const n of descendants) for (const child of nodes) if (child.parent === n.id) descendants.add(child);
    const occupied = [...descendants].filter((n) => n.holder).length;
    const coverage = catalog.companies
        .filter((c) => p.companies.includes(c.id))
        .map((c) => {
            const sites = catalog.branches.filter((b) => b.company_id === c.id && p.branches.includes(b.id));
            return c.name + ' · ' + (sites.map((b) => b.name).join(', ') || 'Todas las sedes');
        });
    return (
        <div className="space-y-5 text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader
                title={p.name}
                subtitle={title?.name + ' · ' + (p.active ? (node?.holder ? 'Ocupado' : 'Vacante') : 'Inactivo')}
                action={
                    <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
                        <Link
                            className="rounded-xl border border-border px-4 py-3 hover:bg-primary-soft"
                            href={tabs['organization/positions/Index'].url}
                        >
                            Volver a puestos
                        </Link>
                        <Button onClick={() => open(edit + 1)}>Editar puesto</Button>
                        {p.active && (
                            <Button variant="primary" onClick={() => choose(true)}>
                                Asignar empleado
                            </Button>
                        )}
                    </div>
                }
            />
            <DetailSections
                sections={['General', 'Ocupación', 'Jerarquía', 'Historial']}
                current={section}
                select={set}
            />
            <section className={panel}>
                {section === 'General' && (
                    <>
                        <h2 className="mb-5 font-bold">Información del puesto</h2>
                        <Properties
                            values={{
                                Cargo: title?.name,
                                Área: title?.area,
                                Departamento: title?.department ?? 'Sin departamento',
                                'Empresa base':
                                    catalog.companies.find((c) => c.id === p.company_id)?.name ?? 'Sin empresa base',
                                'Sede base':
                                    catalog.branches.find((b) => b.id === p.branch_id)?.name ?? 'Sin sede base',
                                'Ocupante actual': node?.holder || '—',
                                Cobertura: p.coverage === 'grupo' ? 'Todo el grupo' : coverage.join(' · '),
                                Descripción: p.description,
                            }}
                        />
                    </>
                )}
                {section === 'Ocupación' && (
                    <>
                        <h2 className="mb-4 font-bold">Ocupación del puesto</h2>
                        {!occupations.length && <p>Sin ocupaciones registradas.</p>}
                        {occupations.map((a) => (
                            <div
                                key={a.id}
                                className="flex flex-wrap items-center gap-5 border-t border-border py-4 text-sm"
                            >
                                <div className="mr-auto">
                                    <Link
                                        className={link}
                                        href={tabInfo(historyTab(a.employee)).url + '?seccion=general'}
                                    >
                                        {a.name}
                                    </Link>
                                    <p className="text-muted">
                                        {a.main ? 'Principal' : 'Secundaria'}
                                        {a.temporary && ' · Temporal'}
                                    </p>
                                </div>
                                {a.start} — {a.end || 'Sin fin'}
                                <strong>{a.status}</strong>
                                <Link className={link} href={tabInfo(historyTab(a.employee)).url}>
                                    {['Vigente', 'Programada'].includes(a.status)
                                        ? 'Gestionar ocupación'
                                        : 'Ver historial'}
                                </Link>
                            </div>
                        ))}
                    </>
                )}
                {section === 'Jerarquía' && (
                    <>
                        <h2 className="mb-5 font-bold">Jerarquía del puesto</h2>
                        <Properties
                            values={{
                                'Puesto superior': parent?.name,
                                'Ocupante del superior': parent?.holder || '—',
                                'Supervisor efectivo': node?.supervisor || 'Sin supervisor disponible',
                                'Puesto del supervisor': node?.supervisor_position || '—',
                                'Subordinados directos': direct.length,
                                'Subordinados indirectos': descendants.size - direct.length,
                                'Puestos ocupados': occupied,
                                'Puestos vacantes': descendants.size - occupied,
                                'Encargo vigente': node?.acting || '—',
                            }}
                        />
                        {direct.map((n) => (
                            <div key={n.id} className="mt-4 flex justify-between border-t border-border pt-4">
                                <Link className={link} href={tabInfo(positionTab(n.id)).url}>
                                    {n.name}
                                </Link>
                                {n.holder || 'Vacante'}
                            </div>
                        ))}
                    </>
                )}
                {section === 'Historial' && (
                    <>
                        <h2 className="mb-4 font-bold">Historial del puesto</h2>
                        {!events.length && <p>Sin cambios registrados.</p>}
                        {events.map((e) => (
                            <div key={e.id} className="border-t border-border py-4 text-sm">
                                <strong>{titles[e.kind] ?? e.kind}</strong>
                                <p className="text-muted">
                                    {e.at} · {e.author}
                                </p>
                                {e.reason && <p>{e.reason}</p>}
                                {e.previous !== e.parent && (
                                    <p>
                                        Superior · {e.previous || 'Sin superior'} → {e.parent || 'Sin superior'}
                                    </p>
                                )}
                            </div>
                        ))}
                    </>
                )}
            </section>
            {pick && (
                <EmployeePicker employees={employees} catalog={catalog} position={p} onClose={() => choose(false)} />
            )}
            {edit > 0 && <PositionDialog key={edit} catalog={catalog} position={p} />}
        </div>
    );
}
Show.layout = [AppLayout];
