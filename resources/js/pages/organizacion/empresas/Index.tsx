import { useState } from 'react';
import Icon from '../../../components/Panel/Icon';
import PageHeader from '../../../components/Panel/PageHeader';
import AppLayout from '../../../layouts/AppLayout';
import CompanyDialog from './CompanyDialog';

export interface Empresa {
    id: number;
    razon_social: string;
    nombre_comercial: string | null;
    nit: string;
    logo_url?: string;
    activa: boolean;
}

const actions = [
    { icon: 'addBuilding', label: 'Crear empresa', detail: 'Registra una nueva persona jurídica' },
    { icon: 'hierarchy', label: 'Ver estructura', detail: 'Consulta la estructura del grupo' },
    { icon: 'download', label: 'Exportar listado', detail: 'Descarga el listado de empresas' },
] as const;

const panel =
    'rounded-[1em] border border-border/60 bg-linear-to-br from-surface to-background p-[1.2em] shadow-md shadow-navy/8';
const badge = 'grid size-[2.5em] shrink-0 place-items-center rounded-[0.75em] bg-primary-tint text-primary';
const control = 'rounded-[0.75em] border border-border bg-surface px-[0.8em]';

function Summary({ empresas }: { empresas: Empresa[] }) {
    const stats = [
        { icon: 'building', label: 'Empresas activas', value: empresas.filter((e) => e.activa).length },
        { icon: 'pin', label: 'Sedes asociadas', value: 0 },
        { icon: 'tag', label: 'Marcas relacionadas', value: 0 },
        { icon: 'team', label: 'Empleados asignados', value: 0 },
    ] as const;

    return (
        <dl className="my-[1.25em] grid grid-cols-4 gap-[0.8em]">
            {stats.map(({ icon, label, value }) => (
                <div
                    key={icon}
                    className="relative flex min-h-[5.6em] flex-col justify-center rounded-[1em] border border-border/60 bg-surface pr-2 pl-[6.8em] shadow-[0_3px_8px] shadow-navy/8"
                >
                    <dt className="leading-snug">
                        <span className="absolute top-1/2 left-[1.9em] grid size-[3.5em] -translate-y-1/2 place-items-center rounded-[1em] bg-primary-tint text-primary">
                            <Icon name={icon} className="size-[1.7em]" />
                        </span>
                        {label}
                    </dt>
                    <dd className="text-[2em] leading-[1.1] font-extrabold">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

function CompanyList({
    empresas,
    onCreate,
    onEdit,
}: {
    empresas: Empresa[];
    onCreate: () => void;
    onEdit: (empresa: Empresa) => void;
}) {
    const count = empresas.length;
    return (
        <section className={`${panel} flex min-w-0 flex-col`} aria-label="Listado de empresas">
            <div className="mb-[1.8em] flex h-[3em] items-center gap-[0.9em] text-[0.84em]">
                <button
                    type="button"
                    onClick={onCreate}
                    className="flex h-full cursor-pointer items-center gap-2 rounded-[0.75em] bg-primary px-[1.1em] font-bold text-surface hover:bg-primary-dark"
                >
                    <Icon name="plus" className="size-[1.2em]" /> Nueva empresa
                </button>
                <label className={`${control} flex h-[2.8em] min-w-0 flex-1 items-center gap-[0.7em]`}>
                    <Icon name="search" className="size-[1.25em] shrink-0" />
                    <input
                        disabled
                        type="search"
                        aria-label="Buscar empresa"
                        placeholder="Buscar empresa..."
                        className="min-w-0 flex-1 placeholder:text-muted"
                    />
                </label>
                <button type="button" disabled className={`${control} h-[2.8em]`}>
                    Estado
                </button>
                <button type="button" disabled className={`${control} h-[2.8em]`}>
                    Buscar
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-[0.875em]">
                    <thead className="bg-primary-soft text-[0.94em]">
                        <tr className="h-[3.2em] [&>th]:px-[0.9em]">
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
                        </tr>
                    </thead>
                    <tbody>
                        {empresas.map((empresa) => (
                            <tr key={empresa.id} className="h-[4.7em] border-b border-border [&>td]:px-[0.85em]">
                                <th scope="row" className="pl-[0.6em]">
                                    <div className="flex items-center gap-[0.7em]">
                                        {empresa.logo_url ? (
                                            <img
                                                src={empresa.logo_url}
                                                alt=""
                                                loading="lazy"
                                                className="size-[2.85em] shrink-0 rounded-xl bg-surface object-contain"
                                            />
                                        ) : (
                                            <span className={`${badge} text-[1.14em]`}>
                                                <Icon name="building" className="size-[1.3em]" />
                                            </span>
                                        )}
                                        <div className="min-w-0 wrap-anywhere">
                                            {empresa.razon_social}
                                            <span className="mt-1 block text-[0.85em] font-normal text-muted">
                                                {empresa.nombre_comercial}
                                            </span>
                                        </div>
                                    </div>
                                </th>
                                <td>{empresa.nit}</td>
                                <td className="text-center">0</td>
                                <td>Sin puestos asignados</td>
                                <td>
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[0.93em] font-bold ${empresa.activa ? 'bg-primary-tint text-link' : 'bg-background text-muted'}`}
                                    >
                                        <span className="size-[0.5em] rounded-full bg-current" />
                                        {empresa.activa ? 'Activa' : 'Inactiva'}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        onClick={() => onEdit(empresa)}
                                        aria-label={`Editar ${empresa.razon_social}`}
                                        className="flex cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-2 py-1 text-[0.86em] hover:border-primary-border hover:bg-primary-soft hover:text-link"
                                    >
                                        <Icon name="edit" className="size-[1em]" />
                                        Editar
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {!count && (
                            <tr>
                                <td colSpan={6} className="h-[14.1em] border-b border-border text-center">
                                    <Icon name="building" className="mx-auto mb-3 size-[2em] text-primary" />
                                    <p className="font-semibold">Aún no hay empresas creadas.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <p className="mt-auto pt-[1.2em] text-[0.85em] text-muted">
                {count ? `Mostrando 1 – ${count} de ${count} ${count === 1 ? 'empresa' : 'empresas'}` : '0 empresas'}
            </p>
        </section>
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

export default function Index({ empresas }: { empresas: Empresa[] }) {
    const [dialog, setDialog] = useState<{ key: number; empresa?: Empresa }>({ key: 0 });
    const openDialog = (empresa?: Empresa) => setDialog((prev) => ({ key: prev.key + 1, empresa }));

    return (
        <div className="text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader title="Empresas" subtitle="Administra las personas jurídicas del Grupo Perdomo." />
            <Summary empresas={empresas} />
            <div className="grid grid-cols-[minmax(0,1fr)_26.3%] gap-[1em]">
                <CompanyList empresas={empresas} onCreate={() => openDialog()} onEdit={openDialog} />
                <QuickActions total={empresas.length} onCreate={() => openDialog()} />
            </div>
            {dialog.key > 0 && <CompanyDialog key={dialog.key} empresa={dialog.empresa} />}
        </div>
    );
}

Index.layout = [AppLayout];
