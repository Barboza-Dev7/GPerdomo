import { Link } from '@inertiajs/react';
import Icon from '../../components/UI/Icon';
import PageHeader from '../../components/UI/PageHeader';
import { tabs } from '../../components/Panel/tabs';
import AppLayout from '../../layouts/AppLayout';

const sectionsFor = (totalCompanies: number, totalBrands: number, totalBranches: number, totalEmployees: number) =>
    [
        {
            title: 'Empresas',
            description: 'Personas jurídicas del grupo',
            icon: 'building',
            count: totalCompanies,
            href: tabs['organization/companies/Index'].url,
        },
        {
            title: 'Marcas',
            description: 'Marcas comercializadas',
            icon: 'tag',
            count: totalBrands,
            href: tabs['organization/brands/Index'].url,
        },
        {
            title: 'Sedes',
            description: 'Establecimientos y ubicaciones',
            icon: 'pin',
            count: totalBranches,
            href: tabs['organization/branches/Index'].url,
        },
        {
            title: 'Áreas y departamentos',
            description: 'Divisiones empresariales',
            icon: 'layers',
            href: tabs['organization/areas/Index'].url,
        },
        {
            title: 'Cargos',
            description: 'Catálogo de cargos laborales',
            icon: 'briefcase',
            href: tabs['organization/jobtitles/Index'].url,
        },
        {
            title: 'Puestos',
            description: 'Plazas y dependencias jerárquicas',
            icon: 'hierarchy',
            href: tabs['organization/positions/Index'].url,
        },
        {
            title: 'Empleados',
            description: 'Personal del grupo',
            icon: 'team',
            count: totalEmployees,
            href: tabs['organization/employees/Index'].url,
        },
        {
            title: 'Asignaciones',
            description: 'Ocupación de puestos laborales',
            icon: 'hierarchy',
            href: tabs['organization/assignments/Index'].url,
        },
        {
            title: 'Organigrama',
            description: 'Estructura y jerarquía empresarial',
            icon: 'hierarchy',
        },
    ] as const;

const card =
    'relative flex rounded-[1em] border border-border/60 bg-surface shadow-[0_3px_8px] shadow-navy/8 has-[a]:hover:border-primary-highlight has-[a]:focus-within:ring-2 has-[a]:focus-within:ring-focus';
const badge = 'grid shrink-0 place-items-center bg-primary-tint text-primary';

function SectionTitle({ section }: { section: ReturnType<typeof sectionsFor>[number] }) {
    if (!('href' in section)) return section.title;

    return (
        <Link href={section.href} className="after:absolute after:inset-0 after:z-10 after:rounded-[1em]">
            {section.title}
        </Link>
    );
}

export default function Index({
    totalCompanies,
    totalBrands,
    totalBranches,
    totalEmployees = 0,
}: {
    totalCompanies: number;
    totalBrands: number;
    totalBranches: number;
    totalEmployees?: number;
}) {
    const sections = sectionsFor(totalCompanies, totalBrands, totalBranches, totalEmployees);
    return (
        <div className="text-[clamp(0.875rem,min(1.04vw,1.8dvh),1.25rem)] text-navy">
            <PageHeader title="Organización" subtitle="Administra la estructura empresarial de Grupo Perdomo." />

            <dl className="my-[min(1.25em,2.2dvh)] grid grid-cols-4 gap-[0.8em]">
                {sections.map(
                    (section) =>
                        'count' in section && (
                            <div
                                key={section.title}
                                className={`${card} min-h-[5.6em] flex-col items-start justify-center pl-[6.8em]`}
                            >
                                <dt className="leading-snug">
                                    <span
                                        className={`${badge} absolute top-1/2 left-[1.9em] size-[3.5em] -translate-y-1/2 rounded-[1em]`}
                                    >
                                        <Icon name={section.icon} className="size-[1.7em]" />
                                    </span>
                                    <SectionTitle section={section} />
                                </dt>
                                <dd className="text-[2em] leading-[1.1] font-extrabold">{section.count}</dd>
                            </div>
                        ),
                )}
            </dl>

            <h2 className="mb-[0.55em] text-[1.5em] leading-tight font-extrabold tracking-[-0.035em]">
                Estructura empresarial
            </h2>
            <ul className="grid grid-cols-2 gap-x-[1.1em] gap-y-[min(0.65em,1.12dvh)]">
                {sections.map((section) => (
                    <li
                        key={section.title}
                        className={`${card} min-h-[min(4.85em,8.7dvh)] items-center gap-[1.4em] px-[1.55em] py-[0.7em] last:col-span-2`}
                    >
                        <span className={`${badge} size-[3em] rounded-[0.85em]`}>
                            <Icon name={section.icon} className="size-[1.7em]" />
                        </span>
                        <div>
                            <h3 className="text-[1.125em] leading-tight font-bold tracking-tight">
                                <SectionTitle section={section} />
                            </h3>
                            <p className="mt-[0.15em] text-[0.925em] leading-snug text-muted">{section.description}</p>
                        </div>
                        {'href' in section && (
                            <Icon name="chevron" className="ml-auto size-[0.9em] shrink-0 -rotate-90 text-muted" />
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}

Index.layout = [AppLayout];
