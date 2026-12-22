import { useForm } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';
import FormActions from '../../../components/Forms/FormActions';
import LogoUpload from '../../../components/Forms/LogoUpload';
import Switch from '../../../components/Forms/Switch';
import TextField, { TextArea } from '../../../components/Forms/TextField';
import { tabs } from '../../../components/Panel/tabs';
import SideModal from '../../../components/UI/SideModal';
import type { Brand } from './types';

function capitalizeFirstLetter(value: string) {
    return value.replace(/\p{L}/u, (letter) => letter.toUpperCase());
}

function formatDescription(value: string) {
    const text = value.trim().replace(/[.\s]+$/u, '');
    return text ? capitalizeFirstLetter(text) + '.' : '';
}

export default function BrandDialog({ brand, onCreated }: { brand?: Brand; onCreated: () => void }) {
    const ref = useRef<HTMLDialogElement>(null);
    const [closed, setClosed] = useState(false);
    const [optimizing, setOptimizing] = useState(false);
    const formId = useId();
    const { data, setData, post, put, errors, processing, recentlySuccessful, clearErrors, setError } = useForm({
        name: brand?.name.toUpperCase() ?? '',
        description: formatDescription(brand?.description ?? ''),
        active: brand?.active ?? true,
        remove_logo: false,
        logo: null as File | null,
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
                    Marca {brand ? 'actualizada' : 'creada'} correctamente.
                </div>
            )}
            <SideModal
                ref={ref}
                title={brand ? 'Editar marca' : 'Crear marca'}
                onClose={() => {
                    setClosed(true);
                    setData('logo', null);
                }}
                footer={
                    <FormActions
                        formId={formId}
                        onCancel={close}
                        processing={processing || optimizing}
                        busyLabel={optimizing ? 'Optimizando…' : 'Guardando…'}
                        submitLabel={brand ? 'Guardar cambios' : 'Crear marca'}
                    />
                }
            >
                <form
                    id={formId}
                    className="space-y-6 text-sm font-semibold"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (processing || optimizing || errors.logo) return;
                        const url = tabs['organization/brands/Index'].url;
                        if (brand) put(`${url}/${brand.id}`, { preserveScroll: true, onSuccess: close });
                        else
                            post(url, {
                                preserveScroll: true,
                                onSuccess: () => {
                                    onCreated();
                                    close();
                                },
                            });
                    }}
                >
                    <TextField
                        label="Nombre"
                        name="name"
                        value={data.name}
                        required
                        maxLength={100}
                        placeholder="Nombre de la marca"
                        onChange={(e) => setData('name', e.target.value.toUpperCase())}
                        error={errors.name}
                    />
                    <TextArea
                        label="Descripción"
                        rows={4}
                        name="description"
                        value={data.description}
                        placeholder="Descripción de la marca"
                        onChange={(e) => setData('description', capitalizeFirstLetter(e.target.value))}
                        onBlur={(e) => setData('description', formatDescription(e.target.value))}
                        error={errors.description}
                    />
                    {!closed && (
                        <LogoUpload
                            label="Logotipo"
                            current={brand?.logo_url}
                            file={data.logo}
                            remove={data.remove_logo}
                            error={errors.logo}
                            busy={optimizing}
                            disabled={processing}
                            onBusy={setOptimizing}
                            onError={(message) => setError('logo', message)}
                            onChange={(logo, remove) => {
                                clearErrors('logo');
                                setData((previous) => ({ ...previous, logo, remove_logo: remove }));
                            }}
                        />
                    )}
                    <Switch
                        name="active"
                        label="Marca activa"
                        checked={data.active}
                        onChange={(value) => setData('active', value)}
                        error={errors.active}
                    />
                </form>
            </SideModal>
        </>
    );
}
