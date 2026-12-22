import { Link } from '@inertiajs/react';
import { lazy, Suspense, useState } from 'react';
import { branchTab, tabInfo, tabs } from '../../../components/Panel/tabs';
import Button from '../../../components/UI/Button';
import Icon from '../../../components/UI/Icon';
import PageHeader from '../../../components/UI/PageHeader';
import AppLayout from '../../../layouts/AppLayout';
import BranchGeneral from './BranchGeneral';
import BranchSettings from './BranchSettings';
import BranchTabs from './BranchTabs';
import type { BranchConfiguration, BranchDetails, CompanyOption } from './types';

const BranchDialog = lazy(() => import('./BranchDialog'));

interface Props extends BranchDetails {
    personal?: boolean;
    staff?: { id: number; employee: number; name: string; position: string; status: string }[];
    companies: CompanyOption[];
    settings: BranchConfiguration | null;
}

export default function Show({ branch, company, createdAt, companies, settings, staff = [], personal }: Props) {
    const url = tabInfo(branchTab(branch.id)).url;
    const [dialog, setDialog] = useState(0);
    return (
        <div className="@container space-y-[1.2em] text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader
                title={branch.name}
                subtitle={company.legal_name}
                action={
                    <div className="flex flex-wrap items-center gap-3 text-[0.9em] font-bold">
                        <Link
                            href={tabs['organization/branches/Index'].url}
                            className="flex items-center gap-2 rounded-xl border border-border px-4 py-3 hover:bg-primary-soft"
                        >
                            <Icon name="arrow" className="size-[1.15em] rotate-180" />
                            Volver a sedes
                        </Link>
                        {!settings && (
                            <Button
                                variant="primary"
                                className="flex items-center gap-2"
                                onClick={() => setDialog((n) => n + 1)}
                            >
                                <Icon name="edit" className="size-[1.15em]" />
                                Editar sede
                            </Button>
                        )}
                    </div>
                }
            />
            <BranchTabs personal={personal} url={url} configuring={!!settings} />
            {personal ? (
                <section className="rounded-xl border border-border bg-surface p-6">
                    <h2 className="mb-4 font-bold">Personal de la sede</h2>
                    {!staff.length && <p>Sin asignaciones ni apoyos vigentes.</p>}
                    {staff.map((s) => (
                        <div key={s.id} className="flex flex-wrap items-center gap-4 border-t border-border py-4">
                            <Link
                                className="mr-auto font-bold hover:text-link"
                                href={'/organizacion/empleados/' + s.employee + '/asignaciones'}
                            >
                                {s.name}
                            </Link>
                            {s.position}
                            <span className="rounded-lg bg-primary-soft px-3 py-1 text-sm text-link">{s.status}</span>
                        </div>
                    ))}
                </section>
            ) : settings ? (
                <BranchSettings settings={settings} url={url + '/configuracion'} />
            ) : (
                <BranchGeneral branch={branch} company={company} createdAt={createdAt} />
            )}
            {dialog > 0 && (
                <Suspense fallback={<p role="status">Cargando formulario.</p>}>
                    <BranchDialog key={dialog} branch={branch} companies={companies} returnToDetail />
                </Suspense>
            )}
        </div>
    );
}

Show.layout = [AppLayout];
