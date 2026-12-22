import { useForm } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';
import FormActions from '../../../components/Forms/FormActions';
import LogoUpload from '../../../components/Forms/LogoUpload';
import Switch from '../../../components/Forms/Switch';
import TextField from '../../../components/Forms/TextField';
import { tabs } from '../../../components/Panel/tabs';
import SideModal from '../../../components/UI/SideModal';
import type { Company } from './types';

export default function CompanyDialog({ company }: { company?: Company }) {
    const ref = useRef<HTMLDialogElement>(null);
    const [closed, setClosed] = useState(false);
    const [optimizing, setOptimizing] = useState(false);
    const formId = useId();
    const { data, setData, post, put, errors, processing, recentlySuccessful, clearErrors, setError } = useForm({
        legal_name: company?.legal_name.toUpperCase() ?? '',
        trade_name: company?.trade_name?.toUpperCase() ?? '',
        nit: company?.nit ?? '',
        active: company?.active ?? true,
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
                    Empresa {company ? 'actualizada' : 'creada'} correctamente.
                </div>
            )}
            <SideModal
                ref={ref}
                title={company ? 'Editar empresa' : 'Crear empresa'}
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
                        submitLabel={company ? 'Guardar cambios' : 'Guardar empresa'}
                    />
                }
            >
                <form
                    id={formId}
                    className="space-y-6 text-sm font-semibold"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (processing || optimizing || errors.logo) return;
                        const url = tabs['organization/companies/Index'].url;
                        if (company) put(`${url}/${company.id}`, { preserveScroll: true, onSuccess: close });
                        else post(url, { preserveScroll: true, onSuccess: close });
                    }}
                >
                    <TextField
                        label="Razón social"
                        name="legal_name"
                        value={data.legal_name}
                        required
                        maxLength={200}
                        placeholder="Nombre legal de la empresa"
                        onChange={(e) => setData('legal_name', e.target.value.toUpperCase())}
                        error={errors.legal_name}
                    />
                    <TextField
                        label="NIT"
                        name="nit"
                        value={data.nit}
                        required
                        maxLength={20}
                        placeholder="Número de identificación tributaria"
                        onChange={(e) => setData('nit', e.target.value)}
                        error={errors.nit}
                    />
                    <TextField
                        label="Nombre comercial"
                        name="trade_name"
                        value={data.trade_name}
                        maxLength={150}
                        placeholder="Nombre con el que opera"
                        onChange={(e) => setData('trade_name', e.target.value.toUpperCase())}
                        error={errors.trade_name}
                    />
                    {!closed && (
                        <LogoUpload
                            label="Logo"
                            current={company?.logo_url}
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
                        label="Empresa activa"
                        checked={data.active}
                        onChange={(value) => setData('active', value)}
                        error={errors.active}
                    />
                </form>
            </SideModal>
        </>
    );
}
