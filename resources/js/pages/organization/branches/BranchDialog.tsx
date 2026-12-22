import { useForm } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';
import FormActions from '../../../components/Forms/FormActions';
import PhotoUpload from '../../../components/Forms/PhotoUpload';
import LocationSelect from '../../../components/Forms/LocationSelect';
import Switch from '../../../components/Forms/Switch';
import TextField, { FieldLabel, FieldError, fieldStyle } from '../../../components/Forms/TextField';
import { tabs } from '../../../components/Panel/tabs';
import SideModal from '../../../components/UI/SideModal';
import type { Branch, CompanyOption } from './types';

const photoOptions = {
    cropRatio: [16, 9],
    maxSize: 1920,
    quality: 0.85,
    maxFileSizeMB: 5,
    maxMegapixels: 40,
    maxOutputMB: 2,
} as const;

interface Props {
    companies: CompanyOption[];
    branch?: Branch;
    returnToDetail?: boolean;
}

export default function BranchDialog({ companies, branch, returnToDetail = false }: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    const [closed, setClosed] = useState(false);
    const formId = useId();
    const [checking, setChecking] = useState(false);
    const { data, setData, post, put, errors, processing, recentlySuccessful, clearErrors, setError } = useForm({
        return_to_detail: returnToDetail,
        company_id: branch?.company_id ?? 0,
        name: branch?.name ?? '',
        department: branch?.department ?? '',
        city: branch?.city ?? '',
        address: branch?.address ?? '',
        phone: branch?.phone ?? '',
        active: branch?.active ?? true,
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
                    Sede {branch ? 'actualizada' : 'creada'} correctamente.
                </div>
            )}
            <SideModal
                ref={ref}
                title={branch ? 'Editar sede' : 'Crear sede'}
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
                        submitLabel={branch ? 'Guardar cambios' : 'Crear sede'}
                    />
                }
            >
                <form
                    id={formId}
                    className="space-y-5 text-sm font-semibold"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (errors.photo || processing || checking) return;
                        const url = tabs['organization/branches/Index'].url;
                        const options = { preserveScroll: true, onSuccess: close };
                        if (branch) put(url + '/' + branch.id, options);
                        else post(url, options);
                    }}
                >
                    <label className="block">
                        <FieldLabel label="Empresa" required />
                        <select
                            className={fieldStyle}
                            name="company_id"
                            required
                            value={data.company_id || ''}
                            onChange={(e) => setData('company_id', Number(e.target.value))}
                        >
                            <option disabled value="">
                                {companies.length ? 'Selecciona una empresa' : 'Primero registra una empresa'}
                            </option>
                            {companies.map((company) => (
                                <option key={company.id} value={company.id}>
                                    {company.name}
                                </option>
                            ))}
                        </select>
                        <FieldError error={errors.company_id} />
                    </label>
                    <TextField
                        label="Nombre de la sede"
                        required
                        name="name"
                        maxLength={150}
                        error={errors.name}
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value.toUpperCase())}
                    />
                    <LocationSelect
                        department={data.department}
                        city={data.city}
                        errors={errors}
                        onChange={(department, city) => {
                            clearErrors('department', 'city');
                            setData({ ...data, department, city });
                        }}
                    />
                    <TextField
                        label="Dirección"
                        name="address"
                        required
                        maxLength={255}
                        value={data.address}
                        error={errors.address}
                        onChange={(e) => setData('address', e.target.value.toUpperCase())}
                    />
                    <TextField
                        label="Teléfono"
                        name="phone"
                        type="tel"
                        maxLength={30}
                        value={data.phone}
                        error={errors.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                    />
                    <Switch
                        label="Sede activa"
                        name="active"
                        checked={data.active}
                        onChange={(value) => setData('active', value)}
                        error={errors.active}
                    />
                    {!closed && (
                        <PhotoUpload
                            label="Foto de la sede"
                            options={photoOptions}
                            current={branch?.photo_url}
                            file={data.photo}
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
                </form>
            </SideModal>
        </>
    );
}
