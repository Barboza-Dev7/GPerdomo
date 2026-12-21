export interface Company {
    id: number;
    legal_name: string;
    trade_name: string | null;
    nit: string;
    logo_url?: string;
    active: boolean;
}
