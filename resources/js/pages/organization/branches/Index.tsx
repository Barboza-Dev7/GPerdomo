import { Link } from '@inertiajs/react';
import { branchTab, tabInfo } from '../../../components/Panel/tabs';
import TableContainer from '../../../components/Tables/TableContainer';
import TableFooter from '../../../components/Tables/TableFooter';
import TableLogo from '../../../components/Tables/TableLogo';
import StatusBadge from '../../../components/Tables/StatusBadge';
import Button from '../../../components/UI/Button';
import Icon from '../../../components/UI/Icon';
import PageHeader from '../../../components/UI/PageHeader';
import SummaryCards from '../../../components/UI/SummaryCards';
import AppLayout from '../../../layouts/AppLayout';

import { useState, lazy, Suspense } from 'react';
import EditButton from '../../../components/Tables/EditButton';
import EmptyState from '../../../components/Tables/EmptyState';
import type { Branch, CompanyOption } from './types';

const BranchDialog = lazy(() => import('./BranchDialog'));

const action =
    'flex items-center gap-2 rounded-md border border-border bg-surface px-2 py-1 text-[0.86em] hover:border-primary-border hover:bg-primary-soft hover:text-link';

export default function Index({ branches, companies }: { branches: Branch[]; companies: CompanyOption[] }) {
    const [dialog, setDialog] = useState<{ key: number; branch?: Branch }>({ key: 0 });
    const openDialog = (branch?: Branch) => setDialog((previous) => ({ key: previous.key + 1, branch }));
    const names = new Map(companies.map((c) => [c.id, c.name]));
    return (
        <div className="text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader
                title="Sedes"
                subtitle="Administra los establecimientos y ubicaciones de Grupo Perdomo."
                action={
                    <Button
                        variant="primary"
                        className="flex items-center gap-2 text-[0.9em] font-bold"
                        onClick={() => openDialog()}
                    >
                        <Icon name="plus" className="size-[1.25em]" />
                        Nueva sede
                    </Button>
                }
            />
            <SummaryCards
                stats={[
                    { icon: 'pin', label: 'Sedes registradas', value: branches.length },
                    { icon: 'pin', label: 'Sedes activas', value: branches.filter((b) => b.active).length },
                ]}
            />
            <TableContainer
                label="Listado de sedes"
                header={
                    <>
                        <th scope="col" className="w-[21%] rounded-l-lg">
                            Sede
                        </th>
                        <th scope="col" className="w-[14%]">
                            Empresa
                        </th>
                        <th scope="col" className="w-[14%]">
                            Departamento
                        </th>
                        <th scope="col" className="w-[15%]">
                            Ciudad
                        </th>
                        <th scope="col" className="w-[9%]">
                            Teléfono
                        </th>
                        <th scope="col" className="w-[11%]">
                            Estado
                        </th>
                        <th scope="col" className="rounded-r-lg">
                            Acciones
                        </th>
                    </>
                }
                footer={
                    <TableFooter visible={branches.length} total={branches.length} singular="sede" plural="sedes" />
                }
            >
                {branches.map((branch) => (
                    <tr key={branch.id}>
                        <th scope="row" className="pl-[0.6em]">
                            <div className="flex items-center gap-[0.7em]">
                                <TableLogo src={branch.photo_url} icon="pin" landscape />
                                <div className="min-w-0 wrap-anywhere">
                                    {branch.name}
                                    <span className="mt-1 block text-[0.85em] font-normal text-muted">
                                        {branch.address}
                                    </span>
                                </div>
                            </div>
                        </th>
                        <td>{names.get(branch.company_id)}</td>
                        <td>{branch.department}</td>
                        <td>{branch.city}</td>
                        <td>{branch.phone ?? '—'}</td>
                        <td>
                            <StatusBadge active={branch.active} />
                        </td>
                        <td>
                            <div className="flex gap-1.5">
                                <Link
                                    href={tabInfo(branchTab(branch.id)).url}
                                    aria-label={`Ver ${branch.name}`}
                                    className={action}
                                >
                                    <Icon name="eye" className="size-[1em]" /> Ver
                                </Link>
                                <EditButton name={branch.name} onClick={() => openDialog(branch)} />
                            </div>
                        </td>
                    </tr>
                ))}
                {!branches.length && <EmptyState columns={7} icon="pin" message="Aún no hay sedes creadas." />}
            </TableContainer>
            {dialog.key > 0 && (
                <Suspense fallback={<p role="status">Cargando formulario…</p>}>
                    <BranchDialog key={dialog.key} branch={dialog.branch} companies={companies} />
                </Suspense>
            )}
        </div>
    );
}
Index.layout = [AppLayout];
