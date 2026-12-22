import { useForm } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';
import FormActions from '../../../components/Forms/FormActions';
import Switch from '../../../components/Forms/Switch';
import TextField, { TextArea, FieldError, FieldLabel, fieldStyle } from '../../../components/Forms/TextField';
import { tabs } from '../../../components/Panel/tabs';
import SideModal from '../../../components/UI/SideModal';
import { capitalizeFirstLetter, formatDescription } from '../description';
import { coveredBranches, eligibleParents, numberedNames } from './coverage';
import type { Catalog, Coverage, Position } from './types';

interface Props {
    catalog: Catalog;
    position?: Position;
}
const section = 'space-y-4 border-t border-border pt-5';
const heading = 'text-base font-bold text-primary';

export default function PositionDialog({ catalog, position }: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    const formId = useId();
    useEffect(() => {
        ref.current?.showModal();
    }, []);
    const close = () => ref.current?.close();
    const { data, setData, transform, post, put, processing, errors, recentlySuccessful, clearErrors } = useForm({
        coverage: position?.coverage ?? ('empresa' as Coverage),
        company_id: position?.company_id ?? (null as number | null),
        branch_id: position?.branch_id ?? (null as number | null),
        companies: position?.companies ?? ([] as number[]),
        branches: position?.branches ?? ([] as number[]),
        job_title_id: position?.job_title_id ?? (null as number | null),
        parent_id: position?.parent_id ?? (null as number | null),
        name: position?.name ?? '',
        quantity: 1,
        description: position?.description ?? '',
        active: position?.active ?? true,
    });
    const [limited, setLimited] = useState(() =>
        data.companies.filter((id) => coveredBranches(catalog, data.branches, id).length > 0),
    );
    const showError = () => ref.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center' });
    useEffect(() => {
        if (Object.keys(errors).length) showError();
    }, [errors]);
    const companyBranches = catalog.branches.filter((b) => b.company_id === data.company_id);
    const titles = catalog.job_titles.filter(
        (t) =>
            t.id === position?.job_title_id ||
            (t.active &&
                (!data.branch_id ||
                    catalog.branch_areas.some((a) => a.branch_id === data.branch_id && a.area_id === t.area_id))),
    );
    const title = titles.find((t) => t.id === data.job_title_id);
    const parents = eligibleParents(catalog, position, data);
    const name = data.name.trim().replace(/\s+/gu, ' ').toUpperCase();
    const preview = numberedNames(catalog.positions, name, data.company_id, data.branch_id, data.quantity);
    const incomplete = limited.some((id) => !coveredBranches(catalog, data.branches, id).length);
    function scope(changes: Partial<typeof data>) {
        const next = { ...data, ...changes };
        if (!eligibleParents(catalog, position, next).some((p) => p.id === next.parent_id)) next.parent_id = null;
        if (
            next.branch_id &&
            next.job_title_id &&
            next.branch_id !== data.branch_id &&
            !catalog.branch_areas.some((a) => a.branch_id === next.branch_id && a.area_id === title?.area_id)
        )
            next.job_title_id = null;
        clearErrors('company_id', 'branch_id', 'coverage', 'parent_id', 'job_title_id');
        setData(next);
    }
    function changeBase(company_id: number | null, coverage = data.coverage) {
        const companies =
            coverage === 'grupo'
                ? []
                : coverage === 'empresa'
                  ? company_id
                      ? [company_id]
                      : []
                  : Array.from(new Set([...data.companies, ...(company_id ? [company_id] : [])]));
        const keep = limited.filter((id) => companies.includes(id));
        setLimited(keep);
        scope({
            company_id,
            coverage,
            branch_id: company_id === data.company_id ? data.branch_id : null,
            companies,
            branches: data.branches.filter((id) =>
                catalog.branches.some((b) => b.id === id && keep.includes(b.company_id)),
            ),
        });
    }
    function changeBranch(branch_id: number | null) {
        const company = data.company_id;
        if (!company) return;
        if (data.coverage === 'grupo' || limited.includes(company)) {
            scope({
                branch_id,
                branches:
                    branch_id && data.coverage !== 'grupo' && !data.branches.includes(branch_id)
                        ? [...data.branches, branch_id]
                        : data.branches,
            });
            return;
        }
        if (branch_id) {
            setLimited([...limited, company]);
            scope({ branch_id, branches: [...data.branches, branch_id] });
        } else scope({ branch_id });
    }
    return (
        <>
            {recentlySuccessful && (
                <div
                    role="status"
                    className="fixed right-8 bottom-8 z-50 rounded-xl bg-navy px-5 py-3 text-base text-surface shadow-lg"
                >
                    {position
                        ? 'Puesto actualizado correctamente.'
                        : data.quantity > 1
                          ? 'Puestos creados correctamente.'
                          : 'Puesto creado correctamente.'}
                </div>
            )}
            <SideModal
                ref={ref}
                title={position ? 'Editar puesto' : 'Nuevo puesto'}
                footer={
                    <FormActions
                        formId={formId}
                        onCancel={close}
                        processing={processing}
                        submitLabel={
                            position
                                ? 'Guardar cambios'
                                : preview.length
                                  ? 'Crear ' + preview.length + ' puestos'
                                  : 'Crear puesto'
                        }
                    />
                }
            >
                <form
                    id={formId}
                    className="space-y-6 text-sm font-semibold"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (processing) return;
                        if (incomplete) {
                            showError();
                            return;
                        }
                        transform(({ quantity, ...values }) => ({
                            ...values,
                            name,
                            description: formatDescription(values.description),
                            ...(!position ? { quantity, confirmed: preview } : {}),
                        }));
                        const url = tabs['organization/positions/Index'].url;
                        const options = { preserveScroll: true, onSuccess: close };
                        if (position) put(url + '/' + position.id, options);
                        else post(url, options);
                    }}
                >
                    <section className="space-y-4">
                        <h3 className={heading}>Ubicación y cobertura</h3>
                        <label className="block">
                            <FieldLabel label="Cobertura del puesto" required />
                            <select
                                name="coverage"
                                className={fieldStyle}
                                value={data.coverage}
                                onChange={(e) => changeBase(data.company_id, e.target.value as Coverage)}
                            >
                                <option value="empresa">Una empresa</option>
                                <option value="empresas">Varias empresas</option>
                                <option value="grupo">Todo el grupo</option>
                            </select>
                        </label>
                        <label className="block">
                            <FieldLabel label="Empresa base" required={data.coverage === 'empresa'} />
                            <select
                                name="company_id"
                                className={fieldStyle}
                                required={data.coverage === 'empresa'}
                                value={data.company_id ?? ''}
                                onChange={(e) => changeBase(Number(e.target.value) || null)}
                            >
                                <option value="">
                                    {data.coverage === 'empresa' ? 'Selecciona una empresa' : 'Sin empresa base'}
                                </option>
                                {catalog.companies
                                    .filter((c) => c.active || c.id === position?.company_id)
                                    .map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                            {!c.active && ' (inactiva)'}
                                        </option>
                                    ))}
                            </select>
                            <FieldError error={errors.company_id} />
                        </label>
                        <label className="block">
                            <FieldLabel label="Sede base" />
                            <select
                                name="branch_id"
                                className={fieldStyle}
                                disabled={!data.company_id}
                                value={data.branch_id ?? ''}
                                onChange={(e) => changeBranch(Number(e.target.value) || null)}
                            >
                                <option value="">Sin sede base</option>
                                {companyBranches
                                    .filter((b) => b.active || b.id === position?.branch_id)
                                    .map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name}
                                            {!b.active && ' (inactiva)'}
                                        </option>
                                    ))}
                            </select>
                            <FieldError error={errors.branch_id} />
                        </label>
                        {data.coverage === 'grupo' ? (
                            <p className="font-normal text-muted">
                                Incluye todas las empresas y sedes actuales y futuras.
                            </p>
                        ) : (
                            <>
                                {data.coverage === 'empresas' && (
                                    <fieldset className="space-y-2">
                                        <legend className="mb-2">Empresas cubiertas · mínimo dos</legend>
                                        {catalog.companies
                                            .filter((c) => c.active || data.companies.includes(c.id))
                                            .map((c) => (
                                                <label className="flex items-center gap-2" key={c.id}>
                                                    <input
                                                        type="checkbox"
                                                        className="accent-primary"
                                                        checked={data.companies.includes(c.id)}
                                                        disabled={data.company_id === c.id}
                                                        onChange={(e) => {
                                                            if (e.target.checked)
                                                                scope({ companies: [...data.companies, c.id] });
                                                            else {
                                                                setLimited(limited.filter((id) => id !== c.id));
                                                                scope({
                                                                    companies: data.companies.filter(
                                                                        (id) => id !== c.id,
                                                                    ),
                                                                    branches: data.branches.filter(
                                                                        (id) =>
                                                                            !catalog.branches.some(
                                                                                (b) =>
                                                                                    b.id === id &&
                                                                                    b.company_id === c.id,
                                                                            ),
                                                                    ),
                                                                });
                                                            }
                                                        }}
                                                    />
                                                    {c.name}
                                                    {!c.active && ' (inactiva)'}
                                                </label>
                                            ))}
                                    </fieldset>
                                )}
                                {catalog.companies
                                    .filter((c) => data.companies.includes(c.id))
                                    .map((c) => {
                                        const list = catalog.branches.filter(
                                            (b) => b.company_id === c.id && (b.active || data.branches.includes(b.id)),
                                        );
                                        const all = !limited.includes(c.id);
                                        return (
                                            <fieldset
                                                key={c.id}
                                                className="space-y-2 rounded-xl border border-border bg-background p-4"
                                            >
                                                <legend className="px-1">Sedes de {c.name}</legend>
                                                <label className="flex items-center gap-2">
                                                    <input
                                                        type="checkbox"
                                                        className="accent-primary"
                                                        checked={all}
                                                        disabled={!list.length}
                                                        onChange={() => {
                                                            setLimited(
                                                                all
                                                                    ? [...limited, c.id]
                                                                    : limited.filter((id) => id !== c.id),
                                                            );
                                                            const other = data.branches.filter(
                                                                (id) => !list.some((b) => b.id === id),
                                                            );
                                                            scope({
                                                                branches:
                                                                    all && data.company_id === c.id && data.branch_id
                                                                        ? [...other, data.branch_id]
                                                                        : other,
                                                            });
                                                        }}
                                                    />
                                                    Todas las sedes
                                                </label>
                                                {!all &&
                                                    list.map((b) => (
                                                        <label
                                                            key={b.id}
                                                            className="flex items-center gap-2 font-normal"
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                className="accent-primary"
                                                                checked={data.branches.includes(b.id)}
                                                                disabled={data.branch_id === b.id}
                                                                onChange={(e) =>
                                                                    scope({
                                                                        branches: e.target.checked
                                                                            ? [...data.branches, b.id]
                                                                            : data.branches.filter((id) => id !== b.id),
                                                                    })
                                                                }
                                                            />
                                                            {b.name}
                                                            {!b.active && ' (inactiva)'}
                                                        </label>
                                                    ))}
                                                {!all && !list.some((b) => data.branches.includes(b.id)) && (
                                                    <FieldError error="Selecciona una sede o marca Todas las sedes." />
                                                )}
                                            </fieldset>
                                        );
                                    })}
                            </>
                        )}
                        <FieldError error={errors.coverage} />
                    </section>
                    <section className={section}>
                        <h3 className={heading}>Cargo y jerarquía</h3>
                        <label className="block">
                            <FieldLabel label="Cargo" required />
                            <select
                                name="job_title_id"
                                className={fieldStyle}
                                required
                                value={data.job_title_id ?? ''}
                                onChange={(e) => setData('job_title_id', Number(e.target.value) || null)}
                            >
                                <option value="">Selecciona un cargo</option>
                                {titles.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {[t.name, t.area, t.department].filter(Boolean).join(' · ')}
                                        {!t.active && ' (inactivo)'}
                                    </option>
                                ))}
                            </select>
                            <FieldError error={errors.job_title_id} />
                        </label>
                        {!titles.length && (
                            <p className="font-normal text-muted">
                                {data.branch_id
                                    ? 'No hay cargos habilitados para las áreas de esta sede.'
                                    : 'No hay cargos habilitados.'}
                            </p>
                        )}
                        <label className="block">
                            <FieldLabel label="Puesto superior" />
                            <select
                                name="parent_id"
                                className={fieldStyle}
                                value={data.parent_id ?? ''}
                                onChange={(e) => setData('parent_id', Number(e.target.value) || null)}
                            >
                                <option value="">Sin puesto superior</option>
                                {parents.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {[
                                            p.name,
                                            catalog.companies.find((c) => c.id === p.company_id)?.name,
                                            catalog.branches.find((b) => b.id === p.branch_id)?.name,
                                        ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </option>
                                ))}
                            </select>
                            <FieldError error={errors.parent_id} />
                        </label>
                    </section>
                    <section className={section}>
                        <h3 className={heading}>Datos del puesto</h3>
                        <TextField
                            name="name"
                            label="Nombre del puesto"
                            required
                            maxLength={data.quantity > 1 ? 145 : 150}
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value.toUpperCase())}
                            error={errors.name}
                        />
                        {!position && (
                            <TextField
                                label="Cantidad de puestos"
                                name="quantity"
                                type="number"
                                min={1}
                                max={100}
                                required
                                value={data.quantity || ''}
                                onChange={(e) => setData('quantity', Number(e.target.value))}
                                error={errors.quantity}
                            />
                        )}
                        {preview.length > 0 && (
                            <div className="rounded-xl bg-primary-soft p-4">
                                <p>Vista previa · {preview.length} puestos</p>
                                <ul className="mt-2 max-h-36 overflow-auto font-normal">
                                    {preview.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        <TextArea
                            name="description"
                            label="Descripción"
                            rows={3}
                            value={data.description}
                            onChange={(e) => setData('description', capitalizeFirstLetter(e.target.value))}
                            onBlur={(e) => setData('description', formatDescription(e.target.value))}
                            error={errors.description}
                        />
                        <Switch
                            name="active"
                            label="Puesto activo"
                            checked={data.active}
                            onChange={(v) => setData('active', v)}
                            error={errors.active}
                        />
                    </section>
                </form>
            </SideModal>
        </>
    );
}
