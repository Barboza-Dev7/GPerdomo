export type Coverage = 'empresa' | 'empresas' | 'grupo';

export interface Position {
    reservations?: { start: string; end: string; name: string; current: boolean }[];
    id: number;
    name: string;
    description: string | null;
    active: boolean;
    coverage: Coverage;
    company_id: number | null;
    branch_id: number | null;
    job_title_id: number;
    parent_id: number | null;
    companies: number[];
    branches: number[];
}

interface Option {
    id: number;
    name: string;
    active: boolean;
}

export interface Catalog {
    positions: Position[];
    companies: Option[];
    branches: (Option & { company_id: number })[];
    job_titles: (Option & {
        area_id: number;
        area: string;
        department_id?: number | null;
        department: string | null;
    })[];
    branch_areas: { branch_id: number; area_id: number }[];
}
export interface Node {
    id: number;
    parent: number;
    name: string;
    holder: string;
    acting: string;
    absent: boolean;
    supervisor: string;
    supervisor_position: string;
}
