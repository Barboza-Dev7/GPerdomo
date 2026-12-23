import { useScope } from './ScopeFilters';
import type { Node } from '../positions/types';
import { useForm } from '@inertiajs/react';
import { useEffect, useRef, useId } from 'react';
import SideModal from '../../../components/UI/SideModal';
import FormActions from '../../../components/Forms/FormActions';
import TextField, { TextArea, FieldError, FieldLabel, fieldStyle } from '../../../components/Forms/TextField';
import type { Catalog } from '../positions/types';
import { actions, type Dialog, type HistoryData } from './types';

interface Props {
    nodes?: Node[];
    employee: number;
    history: HistoryData;
    catalog: Catalog;
    dialog: Dialog;
    onClose: () => void;
    onSaved: () => void;
}
export default function AssignmentDialog({ nodes = [], employee, history, catalog, dialog, onClose, onSaved }: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    const formId = useId();
    useEffect(() => {
        ref.current?.showModal();
    }, []);
    const { action, period: a, movement } = dialog;
    const { today, jobs, periods } = history;
    const job = jobs.find((j) => !j.end);
    const transfer = action === 'traslados';
    const assign = action === 'asignaciones' || transfer;
    const operational = ['apoyos', 'encargos', 'ausencias'].includes(action);
    const closing = action === 'finalizaciones';
    const editing = action === 'editar';
    const date = a && a.start > today ? a.start : today;
    const pos = (id?: number) => catalog.positions.find((p) => p.id === id);
    const { data, setData, errors, processing, post, put } = useForm({
        company: 0,
        position: dialog.position ?? 0,
        start: operational
            ? date + 'T08:00'
            : transfer && a && a.start >= today
              ? new Date(Date.parse(a.start) + 86400000).toISOString().slice(0, 10)
              : today,
        end: operational ? date + 'T17:00' : closing ? date : (a?.end ?? ''),
        reason: '',
        temporary: a?.temporary ?? false,
        effective: editing && a && a.start >= today ? '' : date,
        replacement: 0,
        version: a?.version ?? '',
        source: a?.id ?? 0,
        origin: pos(a?.position)?.branch_id ?? 0,
        destination: 0,
        kind: movement?.kind ?? 'Vacaciones',
    });
    const selected = pos(assign ? data.position : a?.position);
    const title = catalog.job_titles.find((t) => t.id === selected?.job_title_id);
    const base = '/organizacion/empleados/' + employee + '/';
    const url =
        action === 'retiros'
            ? 'vinculaciones/' + job?.id + '/retiros'
            : movement
              ? 'movimientos/' + movement.id + '/cancelaciones'
              : a && !operational
                ? 'asignaciones/' + a.id + (editing ? '' : '/' + action)
                : action;
    const select = (
        label: string,
        key: 'company' | 'position' | 'destination' | 'origin' | 'replacement',
        items: { id: number; name: string }[],
        required = true,
    ) => (
        <label className="block">
            <FieldLabel label={label} required={required} />
            <select
                className={fieldStyle}
                name={key}
                aria-invalid={!!errors[key]}
                required={required}
                value={items.some((item) => item.id === data[key]) ? data[key] : ''}
                onChange={(e) => setData(key, Number(e.target.value))}
            >
                <option value="">{required ? 'Selecciona una opción' : 'Sin reemplazo'}</option>
                {items.map((i) => (
                    <option key={i.id} value={i.id}>
                        {i.name}
                    </option>
                ))}
            </select>
            <FieldError error={errors[key]} />
        </label>
    );
    const branches = catalog.branches
        .filter((b) => b.active && catalog.companies.some((c) => c.id === b.company_id && c.active))
        .map((b) => ({ ...b, name: catalog.companies.find((c) => c.id === b.company_id)?.name + ' · ' + b.name }));
    const scope = useScope(catalog);
    const enabled = catalog.positions.filter(
        (p) =>
            p.active &&
            (p.coverage === 'grupo' ||
                catalog.companies.some(
                    (c) =>
                        c.active &&
                        p.companies.includes(c.id) &&
                        (!catalog.branches.some((b) => b.company_id === c.id && p.branches.includes(b.id)) ||
                            branches.some((b) => b.company_id === c.id && p.branches.includes(b.id))),
                )) &&
            (!p.company_id || catalog.companies.some((c) => c.active && c.id === p.company_id)) &&
            (!p.branch_id || branches.some((b) => b.id === p.branch_id)) &&
            catalog.job_titles.some(
                (t) =>
                    t.active &&
                    t.id === p.job_title_id &&
                    (!p.branch_id ||
                        catalog.branch_areas.some((b) => b.branch_id === p.branch_id && b.area_id === t.area_id)),
            ),
    );
    const available = enabled.filter(
        (p) =>
            scope.matches(p) &&
            p.id !== a?.position &&
            !p.reservations?.some((r) => (!data.end || r.start <= data.end) && (!r.end || r.end >= data.start)),
    );
    const primary = periods.find(
        (p) => p.active && p.primary && p.start <= data.start && (!p.end || p.end >= data.start),
    );
    return (
        <SideModal
            ref={ref}
            title={actions[action]}
            onClose={onClose}
            footer={
                <FormActions
                    formId={formId}
                    onCancel={onClose}
                    processing={processing}
                    submitLabel={
                        ['anulaciones', 'retiros', 'cancelaciones', 'reversiones'].includes(action)
                            ? 'Confirmar'
                            : 'Guardar'
                    }
                />
            }
        >
            <form
                className="space-y-5"
                id={formId}
                data-panel-draft
                onSubmit={(event) => {
                    event.preventDefault();
                    if (processing) return;
                    (editing ? put : post)(base + url, { preserveScroll: true, onSuccess: onSaved });
                }}
            >
                {action === 'ausencias' && (
                    <p className="text-sm text-muted">
                        El motivo será visible en el historial laboral. Evita incluir diagnósticos o datos médicos.
                    </p>
                )}
                {job && (
                    <p className="rounded-xl bg-primary-soft p-4 text-sm">
                        <strong>{job.company}</strong> · Desde {job.start}
                        {a && (
                            <span className="mt-1 block">
                                {pos(a.position)?.name} · {a.start} — {a.end || 'Sin fin'}
                            </span>
                        )}
                    </p>
                )}
                {action === 'vinculaciones' &&
                    select(
                        'Empresa contratante',
                        'company',
                        catalog.companies.filter((c) => c.active),
                    )}
                {action === 'retiros' && (
                    <p>
                        Se cerrarán las asignaciones y movimientos hasta la víspera y se cancelarán los posteriores. El
                        perfil quedará disponible para reingreso.
                    </p>
                )}
                {(assign || operational || action === 'vinculaciones' || action === 'retiros') && (
                    <TextField
                        label={
                            action === 'retiros'
                                ? 'Primer día fuera de la empresa'
                                : action === 'vinculaciones'
                                  ? 'Fecha de ingreso'
                                  : 'Inicio'
                        }
                        type={operational ? 'datetime-local' : 'date'}
                        required
                        max={['vinculaciones', 'retiros'].includes(action) ? today : undefined}
                        name="start"
                        error={errors.start}
                        value={data.start}
                        onChange={(e) => setData('start', e.target.value)}
                    />
                )}
                {(assign || editing || closing || operational) && (
                    <TextField
                        label={operational ? 'Fin (hora de regreso)' : 'Último día trabajado'}
                        type={operational ? 'datetime-local' : 'date'}
                        required={operational || closing || data.temporary}
                        min={assign || operational ? data.start : a?.start}
                        name="end"
                        error={errors.end}
                        value={data.end}
                        onChange={(e) => setData('end', e.target.value)}
                    />
                )}
                {assign && (
                    <details className="text-sm">
                        <summary className="cursor-pointer font-semibold text-link">
                            Filtrar puestos por estructura
                        </summary>
                        <div className="mt-3 grid grid-cols-2 gap-2">{scope.controls}</div>
                    </details>
                )}
                {transfer && (
                    <p className="text-sm text-muted">
                        La plaza de origen quedará libre el día de inicio del nuevo puesto.
                    </p>
                )}
                {assign &&
                    select(
                        'Puesto disponible',
                        'position',
                        available.map((p) => ({
                            ...p,
                            name:
                                p.name +
                                ' · ' +
                                (catalog.branches.find((b) => b.id === p.branch_id)?.name ?? 'Corporativo'),
                        })),
                    )}
                {assign && !available.length && (
                    <p className="text-sm text-muted">
                        No hay plazas habilitadas libres durante todo el periodo. Revisa la sede, el cargo y las fechas.
                    </p>
                )}
                {assign && selected && available.includes(selected) && (
                    <section className="space-y-1 rounded-xl border border-border p-4 text-sm">
                        <strong>
                            {title?.name} · {title?.area}
                        </strong>
                        <p>{title?.department ?? 'Sin departamento'}</p>
                        <p>
                            {selected.coverage === 'grupo'
                                ? 'Todo el grupo'
                                : catalog.companies
                                      .filter((c) => selected.companies.includes(c.id))
                                      .map((c) => c.name)
                                      .join(', ')}
                        </p>
                        <p>
                            Supervisor actual ·{' '}
                            {nodes.find((n) => n.id === selected.id)?.supervisor || 'Sin supervisor disponible'}
                        </p>
                        <p>Superior · {pos(selected.parent_id ?? 0)?.name ?? 'Sin superior'}</p>
                        <p className="font-bold text-primary">
                            {primary && primary.id !== a?.id ? 'Secundaria' : 'Principal'}
                        </p>
                    </section>
                )}
                {(action === 'asignaciones' || editing) && (
                    <label className="flex gap-2">
                        <input
                            type="checkbox"
                            checked={data.temporary}
                            onChange={(e) => setData('temporary', e.target.checked)}
                        />
                        Asignación temporal
                    </label>
                )}
                {action === 'principal' && a?.end && (
                    <p className="text-sm text-muted">
                        Al terminar este periodo, la principal anterior se retomará si sigue vigente.
                    </p>
                )}
                {(action === 'principal' || (editing && a && a.start < today && a.temporary !== data.temporary)) && (
                    <TextField
                        label="Fecha efectiva del cambio"
                        type="date"
                        required
                        min={date}
                        name="effective"
                        error={errors.effective}
                        value={data.effective}
                        onChange={(e) => setData('effective', e.target.value)}
                    />
                )}
                {(closing || action === 'anulaciones') &&
                    a?.primary &&
                    select(
                        'Nueva principal si quedan secundarias',
                        'replacement',
                        periods
                            .filter((p) => p.active && !p.primary && (!p.end || p.end >= today))
                            .map((p) => ({ id: p.id, name: pos(p.position)?.name + ' · ' + p.start })),
                        false,
                    )}
                {action === 'apoyos' && (
                    <>
                        {select(
                            'Sede de origen',
                            'origin',
                            branches.filter((b) => !selected?.branch_id || b.id === selected.branch_id),
                        )}
                        {select(
                            'Sede de destino',
                            'destination',
                            branches.filter(
                                (b) =>
                                    b.id !== data.origin &&
                                    catalog.branch_areas.some(
                                        (x) => x.branch_id === b.id && x.area_id === title?.area_id,
                                    ),
                            ),
                        )}
                    </>
                )}
                {action === 'encargos' &&
                    select(
                        'Puesto a cubrir',
                        'destination',
                        enabled.filter((p) => p.id !== a?.position),
                    )}
                {action === 'ausencias' && (
                    <label className="block">
                        Tipo de ausencia
                        <select
                            className={fieldStyle}
                            name="kind"
                            aria-invalid={!!errors.kind}
                            value={data.kind}
                            onChange={(e) => setData('kind', e.target.value)}
                        >
                            {['Vacaciones', 'Permiso', 'Incapacidad', 'Licencia', 'Otra'].map((t) => (
                                <option key={t}>{t}</option>
                            ))}
                        </select>
                        <FieldError error={errors.kind} />
                    </label>
                )}
                {movement && (
                    <p>
                        {movement.name} · {movement.start} — {movement.end}. Si ya empezó, se conservará el tiempo
                        transcurrido.
                    </p>
                )}
                {action === 'anulaciones' && <p>La asignación quedará anulada en el historial.</p>}
                {action === 'reversiones' && (
                    <p>Se anulará el destino y se restaurará el periodo original si sigue disponible.</p>
                )}
                {(operational ||
                    transfer ||
                    ['retiros', 'reversiones', 'anulaciones', 'finalizaciones'].includes(action)) && (
                    <TextArea
                        label="Motivo"
                        name="reason"
                        error={errors.reason}
                        required
                        maxLength={500}
                        value={data.reason}
                        onChange={(e) => setData('reason', e.target.value)}
                    />
                )}
                <FieldError error={'form' in errors ? String(errors.form) : undefined} />
            </form>
        </SideModal>
    );
}
