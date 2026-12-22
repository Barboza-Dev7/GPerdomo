import { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import SideModal from '../../../components/UI/SideModal';
import TextField from '../../../components/Forms/TextField';
import { historyTab, tabInfo } from '../../../components/Panel/tabs';
import type { Employee } from '../employees/types';
import type { Catalog, Position } from '../positions/types';

export default function EmployeePicker({
    employees,
    position,
    catalog,
    onClose,
}: {
    employees: Employee[];
    position?: Position;
    catalog?: Catalog;
    onClose: () => void;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        ref.current?.showModal();
    }, []);
    const [search, setSearch] = useState('');
    const title = catalog?.job_titles.find((t) => t.id === position?.job_title_id);
    const options = employees.filter(
        (e) => e.active && (e.name + ' ' + e.document_number).toLowerCase().includes(search.trim().toLowerCase()),
    );
    return (
        <SideModal ref={ref} title={position?.name ?? 'Nueva asignación'} onClose={onClose}>
            {position && (
                <section className="mb-6 space-y-2">
                    {catalog && (
                        <div className="mb-4 space-y-1 rounded-xl bg-primary-soft p-4 text-sm">
                            <strong>
                                {title?.name} · {title?.area}
                            </strong>
                            <p>{title?.department ?? 'Sin departamento'}</p>
                            <p>
                                {position.coverage === 'grupo'
                                    ? 'Todo el grupo'
                                    : catalog.companies
                                          .filter((c) => position.companies.includes(c.id))
                                          .map((c) => c.name)
                                          .join(', ')}
                            </p>
                            <p>
                                Sede base ·{' '}
                                {catalog.branches.find((b) => b.id === position.branch_id)?.name ?? 'Sin sede base'}
                            </p>
                            <p>
                                Superior ·{' '}
                                {catalog.positions.find((p) => p.id === position.parent_id)?.name ?? 'Sin superior'}
                            </p>
                            {position.description && <p>{position.description}</p>}
                        </div>
                    )}
                    <h3 className="font-bold text-primary">Ocupación y reservas</h3>
                    {position.reservations?.map((r) => (
                        <p key={r.start}>
                            {r.name} · {r.start} — {r.end || 'Sin fin'}
                        </p>
                    )) ?? <p>Sin reservas.</p>}
                </section>
            )}
            <TextField
                label="Selecciona un empleado activo"
                placeholder="Nombre o documento"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
            <p className="my-3 text-sm text-muted">Si falta la vinculación laboral, podrás registrarla primero.</p>
            {!options.length && <p role="status">No se encontraron empleados activos.</p>}
            {options.map((e) => (
                <Link
                    key={e.id}
                    onSuccess={onClose}
                    className="block border-b border-border py-4 hover:text-link"
                    href={tabInfo(historyTab(e.id)).url + '?nueva=true&puesto=' + (position?.id ?? 0)}
                >
                    <strong>{e.name}</strong>
                    <span className="block text-sm text-muted">
                        {e.document_number} · {e.position ?? 'Sin asignación'}
                    </span>
                </Link>
            ))}
        </SideModal>
    );
}
