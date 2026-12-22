export interface JobTitle {
    id: number;
    area_id: number;
    department_id: number | null;
    name: string;
    description: string | null;
    active: boolean;
}
