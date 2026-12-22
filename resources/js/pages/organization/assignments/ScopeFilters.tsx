import { useState } from 'react';
import type { Catalog, Position } from '../positions/types';
import type { Employee } from '../employees/types';

export function useScope(catalog?: Catalog, company?: number) {
    const [filters, set] = useState<Record<string, string>>({
        Empresa: catalog?.companies.find((c) => c.id === company)?.name ?? '',
    });
    const fields = {
        Empresa: catalog?.companies.map((c) => c.name),
        Sede: catalog?.branches.map((b) => b.name),
        Área: catalog?.job_titles.map((t) => t.area),
        Departamento: catalog?.job_titles.map((t) => t.department ?? 'Sin departamento'),
        Cargo: catalog?.job_titles.map((t) => t.name),
        Puesto: catalog?.positions.map((p) => p.name),
    };
    const matches = (p: Position) => {
        if (!catalog) return true;
        const t = catalog.job_titles.find((t) => t.id === p.job_title_id);
        const covers = (company: number) => p.coverage === 'grupo' || p.companies.includes(company);
        return (
            (!filters.Empresa || catalog.companies.some((c) => c.name === filters.Empresa && covers(c.id))) &&
            (!filters.Sede ||
                catalog.branches.some(
                    (b) =>
                        b.name === filters.Sede &&
                        covers(b.company_id) &&
                        (!filters.Empresa ||
                            catalog.companies.some((c) => c.name === filters.Empresa && c.id === b.company_id)) &&
                        (p.branches.includes(b.id) ||
                            !catalog.branches.some((s) => s.company_id === b.company_id && p.branches.includes(s.id))),
                )) &&
            (!filters.Área || filters.Área === t?.area) &&
            (!filters.Departamento || filters.Departamento === (t?.department ?? 'Sin departamento')) &&
            (!filters.Cargo || filters.Cargo === t?.name) &&
            (!filters.Puesto || filters.Puesto === p.name)
        );
    };
    const ids = new Set(catalog?.positions.filter(matches).map((p) => p.id));
    const employee = (e: Employee) => !Object.values(filters).some(Boolean) || e.positions?.some((id) => ids.has(id));
    const controls =
        catalog &&
        Object.entries(fields).map(([label, values]) => (
            <select
                className="h-[2.8em] min-w-0 flex-auto rounded-xl border border-border bg-surface px-3"
                key={label}
                aria-label={label}
                value={filters[label] ?? ''}
                onChange={(e) => set({ ...filters, [label]: e.target.value })}
            >
                <option value="">{label}</option>
                {[...new Set(values)].sort().map((v) => (
                    <option key={v}>{v}</option>
                ))}
            </select>
        ));
    return { matches, controls, employee };
}
