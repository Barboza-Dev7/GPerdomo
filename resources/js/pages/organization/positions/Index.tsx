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

function PositionFilters() {
    return (
        <fieldset disabled aria-label="Filtros de puestos" className="mb-[1.8em] min-w-0 space-y-[0.9em] text-[0.84em]">
            <label className={`${control} flex items-center gap-[0.7em]`}>
                <Icon name="search" className="size-[1.25em] shrink-0" />
                <input
                    type="search"
                    aria-label="Nombre del puesto o del ocupante"
                    placeholder="Nombre del puesto o del ocupante"
                    className="min-w-0 flex-1 placeholder:text-muted"
                />
            </label>
            <div className="flex flex-wrap gap-[0.7em]">
                {['Empresa', 'Sede', 'Área', 'Departamento', 'Cargo', 'Ocupación'].map((label) => (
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

export default function Index({ catalog }: { catalog: Catalog }) {
    const [dialog, setDialog] = useState<{ key: number; position?: Position }>({ key: 0 });
    const open = (position?: Position) => setDialog((d) => ({ key: d.key + 1, position }));
    const { positions } = catalog;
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
                        { icon: 'team', label: 'Puestos ocupados', value: 0 },
                        { icon: 'briefcase', label: 'Puestos vacantes', value: active },
                        { icon: 'info', label: 'Puestos inactivos', value: positions.length - active },
                    ]}
                />
            </div>
            <TableContainer
                label="Listado de puestos"
                toolbar={<PositionFilters />}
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
                    <TableFooter
                        visible={positions.length}
                        total={positions.length}
                        singular="puesto"
                        plural="puestos"
                    />
                }
            >
                {positions.map((p) => (
                    <tr key={p.id}>
                        <th scope="row" className="pl-[0.6em] wrap-anywhere">
                            {p.name}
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
                        <td>—</td>
                        <td>
                            <StatusBadge active={p.active} gender="masculine" />
                        </td>
                        <td>
                            <EditButton name={p.name} onClick={() => open(p)} />
                        </td>
                    </tr>
                ))}
                {!positions.length && (
                    <EmptyState columns={7} icon="hierarchy" message="Aún no hay puestos registrados." />
                )}
            </TableContainer>
            {dialog.key > 0 && <PositionDialog key={dialog.key} catalog={catalog} position={dialog.position} />}
        </div>
    );
}

Index.layout = [AppLayout];
