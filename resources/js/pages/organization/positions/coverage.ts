import type { Catalog, Position } from './types';

export function coveredBranches(catalog: Catalog, ids: number[], company: number) {
    return catalog.branches.filter((b) => b.company_id === company && ids.includes(b.id));
}

export function eligibleParents(
    catalog: Catalog,
    current: Position | undefined,
    scope: Pick<Position, 'coverage' | 'companies' | 'branches'>,
) {
    const hierarchy = new Map(catalog.positions.map((p) => [p.id, p.parent_id]));
    return catalog.positions.filter((p) => {
        if (!p.active && current?.parent_id !== p.id) return false;
        const visited = new Set<number>();
        let id: number | null = p.id;
        while (id !== null) {
            if (id === current?.id || visited.has(id)) return false;
            visited.add(id);
            id = hierarchy.get(id) ?? null;
        }
        if (p.coverage === 'grupo') return true;
        if (scope.coverage === 'grupo') return false;
        return scope.companies.every((company) => {
            if (!p.companies.includes(company)) return false;
            const allowed = coveredBranches(catalog, p.branches, company);
            if (!allowed.length) return true;
            const needed = coveredBranches(catalog, scope.branches, company);
            return needed.length > 0 && needed.every((b) => p.branches.includes(b.id));
        });
    });
}

export function numberedNames(
    positions: Position[],
    name: string,
    company: number | null,
    branch: number | null,
    quantity: number,
) {
    if (!name || !Number.isInteger(quantity) || quantity < 2 || quantity > 100) return [];
    const used = new Set(
        positions.filter((p) => p.company_id === company && p.branch_id === branch).map((p) => p.name.toUpperCase()),
    );
    const names: string[] = [];
    for (let i = 1; names.length < quantity; i++) {
        const candidate = name + ' ' + String(i).padStart(2, '0');
        if (!used.has(candidate)) names.push(candidate);
    }
    return names;
}
