import type { Company } from '../companies/types';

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

export type BranchCompany = Pick<Company, 'legal_name' | 'trade_name' | 'nit' | 'logo_url'>;

export interface BranchDetails {
    branch: Branch;
    company: BranchCompany;
    createdAt: string | null;
}

export interface SettingOption {
    id: number;
    name: string;
    active: boolean;
    selected: boolean;
}

export interface BranchConfiguration {
    areas: SettingOption[];
    brands: SettingOption[];
}
