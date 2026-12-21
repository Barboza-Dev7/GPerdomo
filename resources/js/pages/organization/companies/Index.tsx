import { useState } from 'react';
import Icon from '../../../components/UI/Icon';
import PageHeader from '../../../components/UI/PageHeader';
import SummaryCards from '../../../components/UI/SummaryCards';
import AppLayout from '../../../layouts/AppLayout';
import EditButton from '../../../components/Tables/EditButton';
import StatusBadge from '../../../components/Tables/StatusBadge';
import TableToolbar from '../../../components/Tables/TableToolbar';
import TableFooter from '../../../components/Tables/TableFooter';
import TableContainer from '../../../components/Tables/TableContainer';
import TableLogo from '../../../components/Tables/TableLogo';
import EmptyState from '../../../components/Tables/EmptyState';
import CompanyDialog from './CompanyDialog';
import type { Company } from './types';

const actions = [
    { icon: 'addBuilding', label: 'Crear empresa', detail: 'Registra una nueva persona jurídica' },
    { icon: 'hierarchy', label: 'Ver estructura', detail: 'Consulta la estructura del grupo' },
    { icon: 'download', label: 'Exportar listado', detail: 'Descarga el listado de empresas' },
] as const;

const panel =
    'rounded-[1em] border border-border/60 bg-linear-to-br from-surface to-background p-[1.2em] shadow-md shadow-navy/8';
const badge = 'grid size-[2.5em] shrink-0 place-items-center rounded-[0.75em] bg-primary-tint text-primary';
function Summary({ companies }: { companies: Company[] }) {
    const stats = [
        { icon: 'building', label: 'Empresas activas', value: companies.filter((e) => e.active).length },
        { icon: 'pin', label: 'Sedes asociadas', value: 0 },
        { icon: 'tag', label: 'Marcas relacionadas', value: 0 },
        { icon: 'team', label: 'Empleados asignados', value: 0 },
    ] as const;

    return <SummaryCards stats={stats} />;
}

function CompanyList({
    companies,
    onCreate,
    onEdit,
}: {
    companies: Company[];
    onCreate: () => void;
    onEdit: (company: Company) => void;
}) {
    return (
        <TableContainer
            label="Listado de empresas"
            toolbar={<TableToolbar resource="empresa" onCreate={onCreate} />}
            header={
                <>
                    <th scope="col" className="w-[23%] rounded-l-lg">
                        Empresa
                    </th>
                    <th scope="col" className="w-[13.5%]">
                        NIT
                    </th>
                    <th scope="col" className="w-[8%]">
                        Sedes
                    </th>
                    <th scope="col">Puestos que cubren la empresa</th>
                    <th scope="col" className="w-[12%]">
                        Estado
                    </th>
                    <th scope="col" className="w-[12.5%] rounded-r-lg">
                        Acciones
                    </th>
                </>
            }
            footer={
                <TableFooter visible={companies.length} total={companies.length} singular="empresa" plural="empresas" />
            }
        >
            {companies.map((company) => (
                <tr key={company.id}>
                    <th scope="row" className="pl-[0.6em]">
                        <div className="flex items-center gap-[0.7em]">
                            <TableLogo src={company.logo_url} icon="building" />
                            <div className="min-w-0 wrap-anywhere">
                                {company.legal_name}
                                <span className="mt-1 block text-[0.85em] font-normal text-muted">
                                    {company.trade_name}
                                </span>
                            </div>
                        </div>
                    </th>
                    <td>{company.nit}</td>
                    <td className="text-center">0</td>
                    <td>Sin puestos asignados</td>

                    <td>
                        <StatusBadge active={company.active} />
                    </td>
                    <td>
                        <EditButton name={company.legal_name} onClick={() => onEdit(company)} />
                    </td>
                </tr>
            ))}
            {!companies.length && <EmptyState columns={6} icon="building" message="Aún no hay empresas creadas." />}
        </TableContainer>
    );
}

function QuickActions({ total, onCreate }: { total: number; onCreate: () => void }) {
    return (
        <aside className={panel}>
            <h2 className="mb-[0.75em] border-l-[0.2em] border-primary-highlight pl-[0.45em] text-[1.5em] leading-tight font-extrabold tracking-[-0.035em]">
                Acciones rápidas
            </h2>
            <div className="grid gap-[0.55em]">
                {actions.map(({ icon, label, detail }) => (
                    <button
                        key={icon}
                        type="button"
                        disabled={icon !== 'addBuilding'}
                        onClick={icon === 'addBuilding' ? onCreate : undefined}
                        className="flex min-h-[3.6em] items-center gap-[0.65em] rounded-[0.8em] border border-border/60 bg-surface p-[0.5em] text-left shadow-sm shadow-navy/8 enabled:cursor-pointer enabled:hover:border-primary-border enabled:hover:bg-primary-soft"
                    >
                        <span className={badge}>
                            <Icon name={icon} className="size-[1.3em]" />
                        </span>
                        <span className="leading-tight">
                            <strong className="block text-[0.9em]">{label}</strong>
                            <span className="mt-1 block text-[0.75em] text-muted">{detail}</span>
                        </span>
                        <Icon name="chevron" className="ml-auto size-[0.9em] shrink-0 -rotate-90 text-muted" />
                    </button>
                ))}
            </div>
            <div className="mt-[1.5em] flex gap-[0.65em] border-t border-border pt-[1em]">
                <Icon name="info" className="mt-0.5 size-[1.2em] shrink-0 text-primary" />
                <div>
                    <p className="text-[0.9em] font-bold">Total de registros: {total}</p>
                    <p className="mt-1 text-[0.75em] text-muted">
                        Gestiona las empresas de Grupo Perdomo, sus sedes, marcas y empleados asociados.
                    </p>
                </div>
            </div>
        </aside>
    );
}

export default function Index({ companies }: { companies: Company[] }) {
    const [dialog, setDialog] = useState<{ key: number; company?: Company }>({ key: 0 });
    const openDialog = (company?: Company) => setDialog((prev) => ({ key: prev.key + 1, company }));

    return (
        <div className="text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader title="Empresas" subtitle="Administra las personas jurídicas del Grupo Perdomo." />
            <Summary companies={companies} />
            <div className="grid grid-cols-[minmax(0,1fr)_26.3%] gap-[1em]">
                <CompanyList companies={companies} onCreate={() => openDialog()} onEdit={openDialog} />
                <QuickActions total={companies.length} onCreate={() => openDialog()} />
            </div>
            {dialog.key > 0 && <CompanyDialog key={dialog.key} company={dialog.company} />}
        </div>
    );
}

Index.layout = [AppLayout];
