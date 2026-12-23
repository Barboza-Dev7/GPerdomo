import { useState } from 'react';
import type { Catalog, Position } from '../positions/types';
import type { Employee } from '../employees/types';

type Option = { id: number; name: string; context?: string };

function options(items: Option[]) {
    const unique = [...new Map(items.map((item) => [item.id, item])).values()];
    const names = new Set<string>();
    const repeated = new Set<string>();
    for (const item of unique) {
        if (names.has(item.name)) repeated.add(item.name);
        names.add(item.name);
    }
    return unique
        .sort((a, b) => a.name.localeCompare(b.name, 'es'))
        .map(({ id, name, context }) => (
            <option key={id} value={id}>
                {repeated.has(name) ? name + ' · ' + (context ? context + ' · ' : '') + '#' + id : name}
            </option>
        ));
}

export function useScope(catalog?: Catalog, company?: number) {
    const [filters, set] = useState<Record<string, number>>({ Empresa: company ?? 0 });
    const companies = catalog?.companies ?? [];
    const branches = catalog?.branches ?? [];
    const titles = catalog?.job_titles ?? [];
    const positions = catalog?.positions ?? [];
    const branch = branches.find((b) => b.id === filters.Sede);
    const byTitle = new Map(titles.map((t) => [t.id, t]));
    const matches = (p: Position) => {
        const t = byTitle.get(p.job_title_id);
        const covers = (id: number) => p.coverage === 'grupo' || p.companies.includes(id);
        return (
            (!filters.Empresa || covers(filters.Empresa)) &&
            (!filters.Sede ||
                (!!branch &&
                    covers(branch.company_id) &&
                    (p.branches.includes(branch.id) ||
                        !branches.some((b) => b.company_id === branch.company_id && p.branches.includes(b.id))))) &&
            (!filters.Área || filters.Área === t?.area_id) &&
            (!filters.Departamento || filters.Departamento === (t?.department_id ?? -1)) &&
            (!filters.Cargo || filters.Cargo === p.job_title_id) &&
            (!filters.Puesto || filters.Puesto === p.id)
        );
    };
    const ids = new Set(positions.filter(matches).map((p) => p.id));
    const employee = (e: Employee) => !Object.values(filters).some(Boolean) || e.positions?.some((id) => ids.has(id));
    const fields = {
        Empresa: companies,
        Sede: branches
            .filter((b) => !filters.Empresa || b.company_id === filters.Empresa)
            .map((b) => ({ ...b, context: companies.find((c) => c.id === b.company_id)?.name })),
        Área: titles.map((t) => ({ id: t.area_id, name: t.area })),
        Departamento: titles.map((t) => ({
            id: t.department_id ?? -1,
            name: t.department ?? 'Sin departamento',
            context: t.area,
        })),
        Cargo: titles.map((t) => ({ ...t, context: t.area })),
        Puesto: positions.map((p) => ({
            ...p,
            context: branches.find((b) => b.id === p.branch_id)?.name ?? 'Corporativo',
        })),
    };
    const controls =
        catalog &&
        Object.entries(fields).map(([label, items]) => (
            <select
                className="h-[2.8em] min-w-0 flex-auto rounded-xl border border-border bg-surface px-3"
                key={label}
                aria-label={label}
                value={filters[label] || ''}
                onChange={(e) => {
                    const id = Number(e.target.value);
                    const next = { ...filters, [label]: id };
                    if (label === 'Empresa' && id && branch?.company_id !== id) next.Sede = 0;
                    set(next);
                }}
            >
                <option value="">{label}</option>
                {options(items)}
            </select>
        ));
    return { matches, controls, employee };
}
