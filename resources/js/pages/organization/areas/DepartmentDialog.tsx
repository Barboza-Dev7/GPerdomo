import { useForm } from '@inertiajs/react';
import { useEffect, useId, useRef } from 'react';
import FormActions from '../../../components/Forms/FormActions';
import Switch from '../../../components/Forms/Switch';
import TextField, { TextArea } from '../../../components/Forms/TextField';
import { capitalizeFirstLetter, formatDescription } from '../description';
import SideModal from '../../../components/UI/SideModal';
import type { Area, Department } from './types';

interface Props {
    area: Area;
    department?: Department;
}

export default function DepartmentDialog({ area, department }: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    const formId = useId();
    const { data, setData, post, put, errors, processing, recentlySuccessful, transform } = useForm({
        name: department?.name ?? '',
        description: department?.description ?? '',
        active: department?.active ?? true,
    });
    useEffect(() => {
        ref.current?.showModal();
    }, []);
    const close = () => ref.current?.close();
    return (
        <>
            {recentlySuccessful && (
                <div
                    role="status"
                    className="fixed right-8 bottom-8 z-50 rounded-xl bg-navy px-5 py-3 text-base text-surface shadow-lg"
                >
                    Departamento {department ? 'actualizado' : 'creado'} correctamente.
                </div>
            )}
            <SideModal
                ref={ref}
                title={department ? 'Editar departamento' : 'Nuevo departamento'}
                footer={
                    <FormActions
                        formId={formId}
                        onCancel={close}
                        processing={processing}
                        submitLabel={department ? 'Guardar cambios' : 'Crear departamento'}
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
                        const url = `/organizacion/areas/${area.id}/departamentos`;
                        const options = { preserveScroll: true, onSuccess: close };
                        if (department) put(`${url}/${department.id}`, options);
                        else post(url, options);
                    }}
                >
                    <label className="block">
                        Área
                        <input
                            className="mt-2 block w-full rounded-xl border border-border bg-background px-4 py-3 text-muted"
                            value={area.name}
                            readOnly
                        />
                    </label>
                    <TextField
                        label="Nombre"
                        name="name"
                        value={data.name}
                        required
                        maxLength={100}
                        placeholder="Nombre del departamento"
                        onChange={(e) => setData('name', e.target.value.toUpperCase())}
                        error={errors.name}
                    />
                    <TextArea
                        label="Descripción"
                        rows={4}
                        name="description"
                        value={data.description}
                        placeholder="Descripción del departamento"
                        onChange={(e) => setData('description', capitalizeFirstLetter(e.target.value))}
                        onBlur={(e) => setData('description', formatDescription(e.target.value))}
                        error={errors.description}
                    />
                    <Switch
                        name="active"
                        label="Departamento activo"
                        checked={data.active}
                        onChange={(value) => setData('active', value)}
                        error={errors.active}
                    />
                </form>
            </SideModal>
        </>
    );
}
