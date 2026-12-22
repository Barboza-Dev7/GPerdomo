import { usePanelEntry } from '../../../components/Panel/usePanelEntry';
import { Link } from '@inertiajs/react';
import { positionTab, tabInfo } from '../../../components/Panel/tabs';
import { useScope } from '../assignments/ScopeFilters';
import EmployeePicker from '../assignments/EmployeePicker';
import type { Employee } from '../employees/types';
import { useState } from 'react';
import EditButton from '../../../components/Tables/EditButton';
import StatusBadge from '../../../components/Tables/StatusBadge';
import PositionDialog from './PositionDialog';
import type { Catalog, Position } from './types';
import EmptyState from '../../../components/Tables/EmptyState';
import TableContainer from '../../../components/Tables/TableContainer';
import TableFooter from '../../../components/Tables/TableFooter';
import Button from '../../../components/UI/Button';
import Icon from '../../../components/UI/Icon';
import PageHeader from '../../../components/UI/PageHeader';
import SummaryCards from '../../../components/UI/SummaryCards';
import AppLayout from '../../../layouts/AppLayout';

const control = 'h-[2.8em] rounded-[0.75em] border border-border bg-surface px-[0.8em]';

interface Props {
    company?: number;
    catalog: Catalog;
    employees?: Employee[];
}
export default function Index(props: Props) {
    const key = usePanelEntry(props.company ? String(props.company) : '');
    return <List key={key} {...props} />;
}
function List({ catalog, employees = [], company }: Props) {
    const [pick, setPick] = useState<Position>();
    const scope = useScope(catalog, company);
    const [search, setSearch] = useState('');
    const [state, setState] = useState(company ? 'Activo' : '');
    const [dialog, setDialog] = useState<{ key: number; position?: Position }>({ key: 0 });
    const open = (position?: Position) => setDialog((d) => ({ key: d.key + 1, position }));
    const { positions } = catalog;
    const occupant = (p: Position) => p.reservations?.find((r) => r.current)?.name;
    const visible = positions.filter(
        (p) =>
            scope.matches(p) &&
            (!state ||
                (state === 'Activo' && p.active) ||
                state === (!p.active ? 'Inactivo' : occupant(p) ? 'Ocupado' : 'Vacante')) &&
            (p.name + ' ' + (occupant(p) ?? '')).toLowerCase().includes(search.toLowerCase().trim()),
    );
    const occupied = positions.filter((p) => p.active && occupant(p)).length;
    const active = positions.filter((p) => p.active).length;
    const labels = (items: { id: number; name: string }[]) => new Map(items.map((i) => [i.id, i.name]));
    const titles = labels(catalog.job_titles);
    const companies = labels(catalog.companies);
    const branches = labels(catalog.branches);
    const parents = labels(positions);
    return (
        <div className="@container text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader
                title="Puestos organizacionales"
                subtitle="Administra las plazas laborales y la estructura jerárquica de Grupo Perdomo."
                action={
                    <Button
                        variant="primary"
                        onClick={() => open()}
                        className="flex items-center gap-2 text-[0.9em] font-bold"
                    >
                        <Icon name="plus" className="size-[1.25em]" />
                        Nuevo puesto
                    </Button>
                }
            />
            <div className="contents [&>dl]:grid-flow-row [&>dl]:grid-cols-1 @lg:[&>dl]:grid-cols-2 @5xl:[&>dl]:grid-cols-4">
                <SummaryCards
                    stats={[
                        { icon: 'hierarchy', label: 'Puestos activos', value: active },
                        { icon: 'team', label: 'Puestos ocupados', value: occupied },
                        { icon: 'briefcase', label: 'Puestos vacantes', value: active - occupied },
                        { icon: 'info', label: 'Puestos inactivos', value: positions.length - active },
                    ]}
                />
            </div>
            <TableContainer
                label="Listado de puestos"
                toolbar={
                    <div className="mb-6 flex flex-wrap gap-3 text-sm">
                        <label className={control + ' flex w-full items-center gap-2'}>
                            <Icon name="search" className="size-5" />
                            <input
                                type="search"
                                className="flex-1"
                                aria-label="Nombre del puesto o del ocupante"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Nombre del puesto o del ocupante"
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
                            <option>Ocupado</option>
                            <option>Vacante</option>
                            <option>Inactivo</option>
                        </select>
                    </div>
                }
                header={
                    <>
                        <th scope="col" className="w-1/5 rounded-l-lg">
                            Puesto
                        </th>
                        <th scope="col" className="w-1/5">
                            Cargo
                        </th>
                        <th scope="col" className="whitespace-nowrap">
                            Empresa y sede
                        </th>
                        <th scope="col">Superior</th>
                        <th scope="col">Ocupante</th>
                        <th scope="col">Estado</th>
                        <th scope="col" className="rounded-r-lg">
                            Acciones
                        </th>
                    </>
                }
                footer={
                    <TableFooter visible={visible.length} total={positions.length} singular="puesto" plural="puestos" />
                }
            >
                {visible.map((p) => (
                    <tr key={p.id}>
                        <th scope="row" className="pl-[0.6em] wrap-anywhere">
                            <Link href={tabInfo(positionTab(p.id)).url} className="hover:text-link hover:underline">
                                {p.name}
                            </Link>
                        </th>
                        <td className="wrap-anywhere">{titles.get(p.job_title_id)}</td>
                        <td>
                            {p.coverage === 'grupo'
                                ? 'Todo el grupo'
                                : p.coverage === 'empresas'
                                  ? 'Varias empresas'
                                  : companies.get(p.company_id!)}
                            <div className="text-muted">
                                {p.coverage === 'grupo'
                                    ? 'Corporativo'
                                    : p.coverage === 'empresas'
                                      ? p.companies.length + ' empresas'
                                      : p.branches.length === 1
                                        ? branches.get(p.branches[0])
                                        : p.branches.length
                                          ? p.branches.length + ' sedes'
                                          : 'Todas las sedes'}
                            </div>
                        </td>
                        <td>{p.parent_id ? parents.get(p.parent_id) : '—'}</td>
                        <td>{occupant(p) ?? '—'}</td>
                        <td>
                            {p.active ? (
                                <span className="rounded-lg bg-primary-soft px-2 py-1 text-sm font-bold text-primary">
                                    {occupant(p) ? 'Ocupado' : 'Vacante'}
                                </span>
                            ) : (
                                <StatusBadge active={false} gender="masculine" />
                            )}
                        </td>
                        <td>
                            <Link
                                className="mr-2 text-sm text-link hover:underline"
                                href={tabInfo(positionTab(p.id)).url}
                            >
                                Ver
                            </Link>
                            <EditButton name={p.name} onClick={() => open(p)} />{' '}
                            {p.active && (
                                <button className="mr-2 text-sm text-link hover:underline" onClick={() => setPick(p)}>
                                    Asignar
                                </button>
                            )}
                        </td>
                    </tr>
                ))}
                {!visible.length && <EmptyState columns={7} icon="hierarchy" message="No se encontraron puestos." />}
            </TableContainer>
            {pick && (
                <EmployeePicker
                    catalog={catalog}
                    position={pick}
                    employees={employees}
                    onClose={() => setPick(undefined)}
                />
            )}
            {dialog.key > 0 && <PositionDialog key={dialog.key} catalog={catalog} position={dialog.position} />}
        </div>
    );
}

Index.layout = [AppLayout];
