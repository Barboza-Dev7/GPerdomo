interface CatalogEntry {
    id: number;
    name: string;
    description: string | null;
    active: boolean;
}

export interface Area extends CatalogEntry {
    departments: Department[];
}

export interface Department extends CatalogEntry {
    area_id: number;
}
