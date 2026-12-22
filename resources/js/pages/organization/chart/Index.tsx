import AppLayout from '../../../layouts/AppLayout';
import PageHeader from '../../../components/UI/PageHeader';
interface Node {
    id: number;
    name: string;
    parent: number;
    holder: string;
    acting: string;
    absent: boolean;
    supervisor: string;
}
export default function Index({ nodes }: { nodes: Node[] }) {
    const children = new Map<number, Node[]>();
    for (const n of nodes) children.set(n.parent, [...(children.get(n.parent) ?? []), n]);
    function branch(parent: number) {
        return children.get(parent)?.map((n) => (
            <li key={n.id} className="mt-3">
                <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
                    <h2 className="font-bold text-primary">{n.name}</h2>
                    <p>
                        {n.holder || 'Vacante'}
                        {n.absent && ' · Ausente'}
                    </p>
                    {n.acting && <p className="font-semibold">Encargo · {n.acting}</p>}
                    {!!parent && (
                        <p className="text-sm text-muted">
                            Supervisión · {n.supervisor || 'Sin supervisor disponible'}
                        </p>
                    )}
                </div>
                {children.has(n.id) && <ul className="ml-4 border-l-2 border-primary-tint pl-5">{branch(n.id)}</ul>}
            </li>
        ));
    }
    return (
        <div className="space-y-5 text-navy">
            <PageHeader title="Organigrama" subtitle="Jerarquía actual, titulares y encargos vigentes." />
            <ul>{branch(0)}</ul>
            {!nodes.length && <p>Sin puestos activos.</p>}
        </div>
    );
}
Index.layout = [AppLayout];
