import { Link } from '@inertiajs/react';
import { useState } from 'react';
import Button from '../../../components/UI/Button';
import Icon from '../../../components/UI/Icon';
import PageHeader from '../../../components/UI/PageHeader';
import SummaryCards from '../../../components/UI/SummaryCards';
import AppLayout from '../../../layouts/AppLayout';
import EditButton from '../../../components/Tables/EditButton';
import StatusBadge from '../../../components/Tables/StatusBadge';
import TableFooter from '../../../components/Tables/TableFooter';
import TableContainer from '../../../components/Tables/TableContainer';
import TableLogo from '../../../components/Tables/TableLogo';
import EmptyState from '../../../components/Tables/EmptyState';
import CompanyDialog from './CompanyDialog';
import type { Company } from './types';

interface Props {
    companies: Company[];
    summary: { brands: number; employees: number };
}

function Summary({ companies, summary }: Props) {
    const stats = [
        { icon: 'building', label: 'Empresas activas', value: companies.filter((e) => e.active).length },
        { icon: 'pin', label: 'Sedes asociadas', value: companies.reduce((sum, c) => sum + c.branch_count, 0) },
        { icon: 'tag', label: 'Marcas relacionadas', value: summary.brands },
        { icon: 'team', label: 'Empleados asignados', value: summary.employees },
    ] as const;

    return <SummaryCards stats={stats} />;
}

function CompanyList({ companies, onEdit }: { companies: Company[]; onEdit: (company: Company) => void }) {
    return (
        <TableContainer
            label="Listado de empresas"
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
                    <td className="text-center">{company.branch_count}</td>
                    <td>
                        <Link
                            className="font-semibold text-link hover:underline"
                            href={'/organizacion/puestos?empresa=' + company.id}
                        >
                            {company.occupied ?? 0} de {company.positions ?? 0} ocupados
                        </Link>
                        <Link
                            className="block text-sm text-link hover:underline"
                            href={'/organizacion/asignaciones?empresa=' + company.id}
                        >
                            Ver personal
                        </Link>
                    </td>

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

export default function Index({ companies, summary }: Props) {
    const [dialog, setDialog] = useState<{ key: number; company?: Company }>({ key: 0 });
    const openDialog = (company?: Company) => setDialog((prev) => ({ key: prev.key + 1, company }));

    return (
        <div className="text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader
                title="Empresas"
                subtitle="Administra las personas jurídicas del Grupo Perdomo."
                action={
                    <Button
                        variant="primary"
                        className="flex items-center gap-2 text-[0.9em] font-bold"
                        onClick={() => openDialog()}
                    >
                        <Icon name="plus" className="size-[1.25em]" />
                        Nueva empresa
                    </Button>
                }
            />
            <Summary companies={companies} summary={summary} />
            <CompanyList companies={companies} onEdit={openDialog} />
            {dialog.key > 0 && <CompanyDialog key={dialog.key} company={dialog.company} />}
        </div>
    );
}

Index.layout = [AppLayout];
