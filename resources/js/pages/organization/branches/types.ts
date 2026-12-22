export interface Branch {
    id: number;
    company_id: number;
    name: string;
    address: string;
    department: string;
    city: string;
    phone: string | null;
    active: boolean;
    photo_url?: string;
}
export interface CompanyOption {
    id: number;
    name: string;
}
