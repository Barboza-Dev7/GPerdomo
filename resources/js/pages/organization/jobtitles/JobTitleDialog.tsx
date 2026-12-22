import { useForm } from '@inertiajs/react';
import { useEffect, useId, useRef } from 'react';
import FormActions from '../../../components/Forms/FormActions';
import Switch from '../../../components/Forms/Switch';
import TextField, { TextArea, fieldStyle, FieldLabel, FieldError } from '../../../components/Forms/TextField';
import { capitalizeFirstLetter, formatDescription } from '../description';
import SideModal from '../../../components/UI/SideModal';
import type { Area } from '../areas/types';
import { tabs } from '../../../components/Panel/tabs';
import type { JobTitle } from './types';

interface Props {
    areas: Area[];
    jobTitle?: JobTitle;
}

export default function JobTitleDialog({ areas, jobTitle }: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    const formId = useId();
    const { data, setData, post, put, errors, processing, recentlySuccessful, transform } = useForm({
        area_id: jobTitle?.area_id ?? (null as number | null),
        department_id: jobTitle?.department_id ?? (null as number | null),
        name: jobTitle?.name ?? '',
        description: jobTitle?.description ?? '',
        active: jobTitle?.active ?? true,
    });
    useEffect(() => {
        ref.current?.showModal();
    }, []);
    const area = areas.find((item) => item.id === data.area_id);
    const close = () => ref.current?.close();
    return (
        <>
            {recentlySuccessful && (
                <div
                    role="status"
                    className="fixed right-8 bottom-8 z-50 rounded-xl bg-navy px-5 py-3 text-base text-surface shadow-lg"
                >
                    Cargo {jobTitle ? 'actualizado' : 'creado'} correctamente.
                </div>
            )}
            <SideModal
                ref={ref}
                title={jobTitle ? 'Editar cargo' : 'Nuevo cargo'}
                footer={
                    <FormActions
                        formId={formId}
                        onCancel={close}
                        processing={processing}
                        submitLabel={jobTitle ? 'Guardar cambios' : 'Crear cargo'}
                    />
                }
            >
                <form
                    id={formId}
                    className="space-y-6 text-sm font-semibold"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (processing) return;
                        const name = data.name.trim().replace(/\s+/gu, ' ').toUpperCase();
                        transform((values) => ({
                            ...values,
                            name,
                            description: formatDescription(values.description),
                        }));
                        const url = tabs['organization/jobtitles/Index'].url;
                        const options = { preserveScroll: true, onSuccess: close };
                        if (jobTitle) put(`${url}/${jobTitle.id}`, options);
                        else post(url, options);
                    }}
                >
                    <label className="block">
                        <FieldLabel label="Área" required />
                        <select
                            required
                            name="area_id"
                            className={fieldStyle}
                            value={data.area_id ?? ''}
                            aria-invalid={!!errors.area_id}
                            onChange={(e) =>
                                setData({ ...data, area_id: Number(e.target.value) || null, department_id: null })
                            }
                        >
                            <option value="">Selecciona un área</option>
                            {areas.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                    {!item.active && ' (inactiva)'}
                                </option>
                            ))}
                        </select>
                        <FieldError error={errors.area_id} />
                    </label>
                    <label className="block">
                        <FieldLabel label="Departamento" />
                        <select
                            name="department_id"
                            className={fieldStyle}
                            disabled={!area}
                            value={data.department_id ?? ''}
                            aria-invalid={!!errors.department_id}
                            onChange={(e) => setData('department_id', Number(e.target.value) || null)}
                        >
                            <option value="">Sin departamento</option>
                            {area?.departments.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                    {!item.active && ' (inactivo)'}
                                </option>
                            ))}
                        </select>
                        <FieldError error={errors.department_id} />
                    </label>
                    <TextField
                        label="Nombre"
                        name="name"
                        value={data.name}
                        required
                        maxLength={100}
                        placeholder="Nombre del cargo"
                        onChange={(e) => setData('name', e.target.value.toUpperCase())}
                        error={errors.name}
                    />
                    <TextArea
                        label="Descripción"
                        rows={4}
                        name="description"
                        value={data.description}
                        placeholder="Descripción del cargo"
                        onChange={(e) => setData('description', capitalizeFirstLetter(e.target.value))}
                        onBlur={(e) => setData('description', formatDescription(e.target.value))}
                        error={errors.description}
                    />
                    <Switch
                        name="active"
                        label="Cargo activo"
                        checked={data.active}
                        onChange={(value) => setData('active', value)}
                        error={errors.active}
                    />
                    {jobTitle && (
                        <section className="rounded-xl border border-border p-4">
                            <h3 className="font-bold">Roles predeterminados</h3>
                            <p className="mt-1 text-sm text-muted">
                                La consulta de roles estará disponible al integrar Control de acceso.
                            </p>
                        </section>
                    )}
                </form>
            </SideModal>
        </>
    );
}
