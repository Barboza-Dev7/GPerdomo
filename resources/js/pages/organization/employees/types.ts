export interface EmployeeDetails {
    id: number;
    document_type: string;
    document_number: string;
    first_names: string;
    last_names: string;
    phone: string | null;
    email: string | null;
    active: boolean;
    has_photo: boolean;
}

export interface Employee {
    id: number;
    name: string;
    document_number: string;
    photo_url?: string | null;
    photo_version?: number;
    active: boolean;
    current_assignments: number;
    positions?: number[];
    position?: string | null;
    job_title?: string | null;
    company?: string | null;
    branch?: string | null;
    primary?: boolean;
}
