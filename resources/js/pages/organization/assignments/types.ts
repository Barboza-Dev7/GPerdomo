export interface Period {
    id: number;
    position: number;
    title: string;
    start: string;
    end: string;
    primary: boolean;
    temporary: boolean;
    active: boolean;
    version: string;
    previous: number;
}
export interface Job {
    id: number;
    company: string;
    start: string;
    end: string;
    reason: string;
}
export interface Movement {
    id: number;
    kind: string;
    name: string;
    start: string;
    end: string;
    reason: string;
    status: string;
}
export interface HistoryData {
    today: string;
    jobs: Job[];
    periods: Period[];
    movements: Movement[];
}
export const actions = {
    vinculaciones: 'Nueva vinculación',
    retiros: 'Registrar retiro',
    asignaciones: 'Nueva asignación',
    editar: 'Editar',
    principal: 'Hacer principal',
    traslados: 'Trasladar',
    anulaciones: 'Anular',
    finalizaciones: 'Finalizar',
    reversiones: 'Revertir traslado',
    apoyos: 'Registrar apoyo',
    encargos: 'Registrar encargo',
    ausencias: 'Registrar ausencia',
    cancelaciones: 'Cancelar o finalizar movimiento',
};
export type Dialog = { action: keyof typeof actions; period?: Period; movement?: Movement; position?: number };
export function status(a: Period, today: string) {
    if (!a.active) return 'Anulada';
    if (a.end && a.end < today) return 'Finalizada';
    return a.start > today ? 'Programada' : 'Vigente';
}
