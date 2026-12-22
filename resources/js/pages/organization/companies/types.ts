export interface Company {
    id: number;
    branch_count: number;
    positions?: number;
    occupied?: number;
    legal_name: string;
    trade_name: string | null;
    nit: string;
    logo_url?: string;
    active: boolean;
}
