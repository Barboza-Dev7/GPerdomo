import { useForm } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';
import FormActions from '../../../components/Forms/FormActions';
import LocationSelect from '../../../components/Forms/LocationSelect';
import Switch from '../../../components/Forms/Switch';
import TextField, { FieldLabel, FieldError, fieldStyle } from '../../../components/Forms/TextField';
import { tabs } from '../../../components/Panel/tabs';
import SideModal from '../../../components/UI/SideModal';
import type { Branch, CompanyOption } from './types';

export default function BranchDialog({ companies, branch }: { companies: CompanyOption[]; branch?: Branch }) {
    const ref = useRef<HTMLDialogElement>(null);
    const photoInput = useRef<HTMLInputElement>(null);
    const formId = useId();
    const [checking, setChecking] = useState(false);
    const { data, setData, post, put, errors, processing, recentlySuccessful, clearErrors, setError } = useForm({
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
    const [preview, setPreview] = useState('');
    useEffect(() => {
        if (!data.photo) {
            setPreview('');
            return;
        }
        const url = URL.createObjectURL(data.photo);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [data.photo]);
    const photo = data.photo ? preview : data.remove_photo ? undefined : branch?.photo_url;
    const close = () => ref.current?.close();
    async function selectPhoto(input: HTMLInputElement) {
        const file = input.files?.[0];
        clearErrors('photo');
        setData('photo', null);
        if (!file) return;
        setChecking(true);
        try {
            if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 2097152)
                throw new Error();
            const image = await createImageBitmap(file);
            const { width, height } = image;
            image.close();
            if (width * height > 40000000) throw new Error();
            setData((previous) => ({ ...previous, photo: file, remove_photo: false }));
        } catch {
            setError('photo', 'No se pudo aceptar la foto. Verifica el formato, el peso y la resolución.');
        } finally {
            setChecking(false);
        }
    }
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
                onClose={() => setData('photo', null)}
                footer={
                    <FormActions
                        formId={formId}
                        onCancel={close}
                        processing={processing || checking}
                        submitLabel={branch ? 'Guardar cambios' : 'Crear sede'}
                    />
                }
            >
                <form
                    id={formId}
                    className="space-y-5 text-sm font-semibold"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (errors.photo) {
                            photoInput.current?.focus();
                            return;
                        }
                        if (processing || checking) return;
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
                    <label className="block">
                        <FieldLabel label="Foto de la sede" />
                        <input
                            ref={photoInput}
                            type="file"
                            name="photo"
                            disabled={checking || processing}
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => void selectPhoto(e.currentTarget)}
                            className="mt-2 block w-full cursor-pointer truncate rounded-xl border border-dashed border-primary-border bg-primary-soft/50 p-3 font-normal text-muted file:mr-3 file:cursor-pointer file:rounded-lg file:bg-primary-tint file:px-3 file:py-2 file:font-semibold file:text-link"
                        />
                        <span className="mt-1 block font-normal text-muted">
                            JPG, PNG o WebP de hasta 2 MB y 40 megapíxeles.
                        </span>
                        <FieldError error={errors.photo} />
                    </label>
                    {photo && (
                        <img
                            src={photo}
                            alt={data.photo ? 'Vista previa de la nueva foto' : 'Foto actual de la sede'}
                            className="mx-auto max-h-72 max-w-full rounded-xl object-contain"
                        />
                    )}
                    {data.remove_photo && (
                        <p className="text-muted">
                            La foto se quitará al guardar.{' '}
                            <button
                                type="button"
                                disabled={processing || checking}
                                className="cursor-pointer text-link hover:underline"
                                onClick={() => setData('remove_photo', false)}
                            >
                                Deshacer
                            </button>
                        </p>
                    )}
                    {(photo || data.photo || errors.photo) && (
                        <button
                            type="button"
                            className="cursor-pointer text-link hover:underline"
                            disabled={processing || checking}
                            onClick={() => {
                                if (photoInput.current) photoInput.current.value = '';
                                setData({
                                    ...data,
                                    photo: null,
                                    remove_photo: !data.photo && !errors.photo && !!branch?.photo_url,
                                });
                                clearErrors('photo');
                            }}
                        >
                            {errors.photo || (data.photo && branch?.photo_url) ? 'Descartar cambio' : 'Quitar foto'}
                        </button>
                    )}
                </form>
            </SideModal>
        </>
    );
}
