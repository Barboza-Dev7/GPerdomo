import { useRef, useState } from 'react';
import EditButton from '../../../components/Tables/EditButton';
import StatusBadge from '../../../components/Tables/StatusBadge';
import TableLogo from '../../../components/Tables/TableLogo';
import type { Area } from '../areas/types';
import JobTitleDialog from './JobTitleDialog';
import type { JobTitle } from './types';
import EmptyState from '../../../components/Tables/EmptyState';
import TableContainer from '../../../components/Tables/TableContainer';
import TableFooter from '../../../components/Tables/TableFooter';
import Button from '../../../components/UI/Button';
import Icon from '../../../components/UI/Icon';
import PageHeader from '../../../components/UI/PageHeader';
import SummaryCards from '../../../components/UI/SummaryCards';
import AppLayout from '../../../layouts/AppLayout';

const control = 'h-[2.8em] rounded-[0.75em] border border-border bg-surface px-[0.8em]';

export default function Index({ areas, jobTitles }: { areas: Area[]; jobTitles: JobTitle[] }) {
    const [dialog, setDialog] = useState<{ key: number; jobTitle?: JobTitle }>({ key: 0 });
    const openDialog = (jobTitle?: JobTitle) => setDialog((previous) => ({ key: previous.key + 1, jobTitle }));
    const search = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState('');
    const [areaId, setAreaId] = useState('');
    const [status, setStatus] = useState('');
    const areaNames = new Map(areas.map((area) => [area.id, area.name]));
    const departmentNames = new Map(areas.flatMap((area) => area.departments.map((d) => [d.id, d.name] as const)));
    const visible = jobTitles.filter(
        (title) =>
            (!areaId || title.area_id === Number(areaId)) &&
            (!status || title.active === (status === 'active')) &&
            title.name.includes(query),
    );
    const toolbar = (
        <form
            role="search"
            onSubmit={(event) => {
                event.preventDefault();
                setQuery(search.current?.value.trim().toUpperCase() ?? '');
            }}
            aria-label="Filtros de cargos"
            className="mb-[1.8em] flex min-w-0 flex-wrap items-center gap-[0.9em] text-[0.84em]"
        >
            <label className={`${control} flex min-w-0 flex-[1_1_18em] items-center gap-[0.7em]`}>
                <Icon name="search" className="size-[1.25em] shrink-0" />
                <input
                    type="search"
                    ref={search}
                    onChange={(e) => {
                        if (!e.target.value) setQuery('');
                    }}
                    aria-label="Buscar cargo"
                    placeholder="Buscar cargo..."
                    className="min-w-0 flex-1 placeholder:text-muted"
                />
            </label>
            <select aria-label="Área" value={areaId} onChange={(e) => setAreaId(e.target.value)} className={control}>
                <option value="">Todas las áreas</option>
                {areas.map((area) => (
                    <option key={area.id} value={area.id}>
                        {area.name}
                    </option>
                ))}
            </select>
            <select aria-label="Estado" value={status} onChange={(e) => setStatus(e.target.value)} className={control}>
                <option value="">Todos los estados</option>
                <option value="active">Activo</option>
                <option value="inactive">Inactivo</option>
            </select>
            <button
                type="submit"
                className={`${control} cursor-pointer hover:border-primary-border hover:bg-primary-soft`}
            >
                Buscar
            </button>
        </form>
    );

    return (
        <div className="text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader
                title="Cargos"
                subtitle="Administra el catálogo de cargos del grupo empresarial."
                action={
                    <Button
                        variant="primary"
                        onClick={() => openDialog()}
                        className="flex items-center gap-2 text-[0.9em] font-bold"
                    >
                        <Icon name="plus" className="size-[1.25em]" />
                        Nuevo cargo
                    </Button>
                }
            />
            <SummaryCards
                stats={[
                    { icon: 'briefcase', label: 'Cargos registrados', value: jobTitles.length },
                    { icon: 'team', label: 'Cargos activos', value: jobTitles.filter((title) => title.active).length },
                ]}
            />
            <TableContainer
                label="Listado de cargos"
                toolbar={toolbar}
                header={
                    <>
                        <th scope="col" className="w-[40%] rounded-l-lg">
                            Cargo
                        </th>
                        <th scope="col">Área</th>
                        <th scope="col">Departamento</th>
                        <th scope="col">Estado</th>
                        <th scope="col" className="rounded-r-lg">
                            Acciones
                        </th>
                    </>
                }
                footer={
                    <TableFooter visible={visible.length} total={jobTitles.length} singular="cargo" plural="cargos" />
                }
            >
                {visible.map((title) => (
                    <tr key={title.id}>
                        <th scope="row" className="pl-[0.6em]">
                            <div className="flex items-center gap-[0.7em]">
                                <TableLogo icon="briefcase" />
                                <span className="wrap-anywhere">{title.name}</span>
                            </div>
                        </th>
                        <td>{areaNames.get(title.area_id)}</td>
                        <td>
                            {title.department_id === null
                                ? 'Sin departamento'
                                : departmentNames.get(title.department_id)}
                        </td>
                        <td>
                            <StatusBadge active={title.active} />
                        </td>
                        <td>
                            <EditButton name={title.name} onClick={() => openDialog(title)} />
                        </td>
                    </tr>
                ))}
                {!visible.length && (
                    <EmptyState
                        columns={5}
                        icon="briefcase"
                        message={
                            jobTitles.length
                                ? 'No se encontraron cargos con estos filtros.'
                                : 'Aún no hay cargos registrados.'
                        }
                    />
                )}
            </TableContainer>
            {dialog.key > 0 && <JobTitleDialog key={dialog.key} areas={areas} jobTitle={dialog.jobTitle} />}
        </div>
    );
}

Index.layout = [AppLayout];
