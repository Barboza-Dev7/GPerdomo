import { useState } from 'react';
import EditButton from '../../../components/Tables/EditButton';
import StatusBadge from '../../../components/Tables/StatusBadge';
import Icon from '../../../components/UI/Icon';
import DepartmentDialog from './DepartmentDialog';
import type { Area, Department } from './types';

const action = 'flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-[0.88em]';

export default function AreaDetails({ area, onEdit }: { area: Area; onEdit: () => void }) {
    const [dialog, setDialog] = useState<{ key: number; department?: Department }>({ key: 0 });
    const openDialog = (department?: Department) => setDialog((previous) => ({ key: previous.key + 1, department }));

    return (
        <section className="min-w-0 divide-y divide-border rounded-[1em] border border-border/60 bg-surface shadow-[0_3px_8px] shadow-navy/8">
            <div className="p-[1.5em]">
                <div className="flex flex-wrap items-center gap-[0.85em]">
                    <span className="grid size-[3.25em] place-items-center rounded-[0.85em] bg-primary-tint text-primary">
                        <Icon name="layers" className="size-[1.65em]" />
                    </span>
                    <div className="min-w-0 flex-1">
                        <h2 className="mb-1 text-[1.5em] leading-tight font-extrabold tracking-tight wrap-anywhere">
                            {area.name}
                        </h2>
                        <StatusBadge active={area.active} />
                    </div>
                    <button type="button" onClick={onEdit} className={`${action} cursor-pointer hover:bg-primary-soft`}>
                        <Icon name="edit" className="size-[1em]" />
                        Editar área
                    </button>
                </div>
                <p className="mt-[1em] wrap-anywhere whitespace-pre-line text-muted">{area.description ?? 'Sin descripción.'}</p>
            </div>
            <div className="p-[1.5em]">
                <div className="mb-[0.8em] flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[1.15em] font-extrabold">Departamentos ({area.departments.length})</h3>
                    <button
                        type="button"
                        className={`${action} cursor-pointer hover:bg-primary-soft`}
                        onClick={() => openDialog()}
                    >
                        <Icon name="plus" className="size-[1.2em]" />
                        Nuevo departamento
                    </button>
                </div>
                {area.departments.length === 0 ? (
                    <p className="text-muted">No hay departamentos registrados.</p>
                ) : (
                    <ul className="space-y-[0.65em]">
                        {area.departments.map((department) => (
                            <li key={department.id} className="rounded-[0.85em] border border-border p-[0.9em]">
                                <div className="flex items-center justify-between gap-2">
                                    <h4 className="flex min-w-0 items-center gap-[0.75em] font-bold wrap-anywhere">
                                        <Icon name="hierarchy" className="size-[1.2em] shrink-0 text-primary" />
                                        {department.name}
                                    </h4>
                                    <EditButton name={department.name} onClick={() => openDialog(department)} />
                                </div>
                                <p className="my-[0.55em] wrap-anywhere whitespace-pre-line text-muted">
                                    {department.description ?? 'Sin descripción.'}
                                </p>
                                <StatusBadge active={department.active} gender="masculine" />
                            </li>
                        ))}
                    </ul>
                )}
                {dialog.key > 0 && (
                    <DepartmentDialog key={dialog.key} area={area} department={dialog.department} />
                )}
            </div>
        </section>
    );
}
