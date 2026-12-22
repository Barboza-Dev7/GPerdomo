import { useForm } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';
import FormActions from '../../../components/Forms/FormActions';
import PhotoUpload from '../../../components/Forms/PhotoUpload';
import Switch from '../../../components/Forms/Switch';
import TextField, { FieldError, FieldLabel, fieldStyle } from '../../../components/Forms/TextField';
import { tabs } from '../../../components/Panel/tabs';
import SideModal from '../../../components/UI/SideModal';

import type { EmployeeDetails } from './types';

const photoOptions = {
    cropRatio: [1, 1],
    maxSize: 1024,
    quality: 0.9,
    maxFileSizeMB: 5,
    maxMegapixels: 40,
    maxOutputMB: 2,
} as const;

function normalizeName(value: string) {
    return value.trim().replace(/\s+/gu, ' ').toUpperCase();
}

export default function EmployeeDialog({ employee }: { employee?: EmployeeDetails }) {
    const url = tabs['organization/employees/Index'].url;
    const ref = useRef<HTMLDialogElement>(null);
    const formId = useId();
    const [checking, setChecking] = useState(false);
    const [closed, setClosed] = useState(false);
    const { data, setData, post, put, processing, errors, clearErrors, setError, transform, recentlySuccessful } =
        useForm({
            document_type: employee?.document_type ?? 'CC',
            document_number: employee?.document_number ?? '',
            first_names: employee?.first_names ?? '',
            last_names: employee?.last_names ?? '',
            phone: employee?.phone ?? '',
            email: employee?.email ?? '',
            active: employee?.active ?? true,
            remove_photo: false,
            photo: null as File | null,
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
                    Empleado {employee ? 'actualizado' : 'creado'} correctamente.
                </div>
            )}
            <SideModal
                ref={ref}
                title={employee ? 'Editar empleado' : 'Nuevo empleado'}
                onClose={() => {
                    setClosed(true);
                    setData('photo', null);
                }}
                footer={
                    <FormActions
                        formId={formId}
                        onCancel={close}
                        processing={processing || checking}
                        busyLabel={checking ? 'Optimizando…' : 'Guardando…'}
                        submitLabel={employee ? 'Guardar cambios' : 'Crear empleado'}
                    />
                }
            >
                <form
                    id={formId}
                    className="space-y-5 text-sm font-semibold"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (processing || checking || errors.photo) return;
                        transform((values) => ({
                            ...values,
                            document_number: values.document_number.trim(),
                            first_names: normalizeName(values.first_names),
                            last_names: normalizeName(values.last_names),
                            email: values.email.trim().toLowerCase(),
                            phone: values.phone.trim(),
                        }));
                        const options = { preserveScroll: true, onSuccess: close };
                        if (employee) put(url + '/' + employee.id, options);
                        else post(url, options);
                    }}
                >
                    {!closed && (
                        <PhotoUpload
                            label="Foto del empleado"
                            options={photoOptions}
                            file={data.photo}
                            current={employee?.has_photo ? url + '/' + employee.id + '/foto' : undefined}
                            remove={data.remove_photo}
                            error={errors.photo}
                            busy={checking}
                            disabled={processing}
                            onBusy={setChecking}
                            onError={(message) => setError('photo', message)}
                            onChange={(photo, remove_photo) => {
                                clearErrors('photo');
                                setData((previous) => ({ ...previous, photo, remove_photo }));
                            }}
                        />
                    )}
                    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3">
                        <label className="block">
                            <FieldLabel label="Tipo de documento" required />
                            <select
                                required
                                className={fieldStyle}
                                name="document_type"
                                value={data.document_type}
                                onChange={(e) => setData('document_type', e.target.value)}
                            >
                                <option value="CC">CC</option>
                            </select>
                            <FieldError error={errors.document_type} />
                        </label>
                        <TextField
                            label="Número de documento"
                            name="document_number"
                            required
                            maxLength={30}
                            value={data.document_number}
                            error={errors.document_number}
                            onChange={(e) => setData('document_number', e.target.value)}
                        />
                    </div>
                    <TextField
                        label="Nombres"
                        name="first_names"
                        autoComplete="given-name"
                        required
                        maxLength={100}
                        value={data.first_names}
                        error={errors.first_names}
                        onChange={(e) => setData('first_names', e.target.value.toUpperCase())}
                    />
                    <TextField
                        label="Apellidos"
                        name="last_names"
                        autoComplete="family-name"
                        required
                        maxLength={100}
                        value={data.last_names}
                        error={errors.last_names}
                        onChange={(e) => setData('last_names', e.target.value.toUpperCase())}
                    />
                    <TextField
                        label="Teléfono"
                        name="phone"
                        type="tel"
                        maxLength={20}
                        value={data.phone}
                        error={errors.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                    />
                    <TextField
                        label="Correo electrónico"
                        name="email"
                        type="email"
                        maxLength={255}
                        value={data.email}
                        error={errors.email}
                        onChange={(e) => setData('email', e.target.value.toLowerCase())}
                    />
                    <Switch
                        name="active"
                        label="Empleado activo"
                        checked={data.active}
                        onChange={(active) => setData('active', active)}
                        error={errors.active}
                    />
                </form>
            </SideModal>
        </>
    );
}
