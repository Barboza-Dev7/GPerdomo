import { useForm } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';
import SideModal from '../../../components/Panel/SideModal';
import { tabs } from '../../../components/Panel/tabs';

import type { Empresa } from './Index';

const field =
    'mt-2 block w-full rounded-xl border border-border bg-surface px-4 py-3 font-normal placeholder:text-placeholder focus:border-primary focus:ring-3 focus:ring-primary-tint focus:outline-none';

export default function CompanyDialog({ empresa }: { empresa?: Empresa }) {
    const ref = useRef<HTMLDialogElement>(null);
    const formId = useId();
    const fileInput = useRef<HTMLInputElement>(null);
    const { data, setData, post, put, errors, processing, recentlySuccessful, clearErrors } = useForm({
        razon_social: empresa?.razon_social ?? '',
        nombre_comercial: empresa?.nombre_comercial ?? '',
        nit: empresa?.nit ?? '',
        activa: empresa?.activa ?? true,
        quitar_logo: false,
        logo: null as File | null,
    });
    useEffect(() => {
        ref.current?.showModal();
    }, []);
    const [preview, setPreview] = useState('');
    useEffect(() => {
        if (!data.logo) {
            setPreview(data.quitar_logo ? '' : (empresa?.logo_url ?? ''));
            return;
        }
        const url = URL.createObjectURL(data.logo);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [data.logo, data.quitar_logo, empresa?.logo_url]);
    const close = () => ref.current?.close();

    return (
        <>
            {recentlySuccessful && (
                <div
                    role="status"
                    className="fixed right-8 bottom-8 z-50 rounded-xl bg-navy px-5 py-3 text-base text-surface shadow-lg"
                >
                    Empresa {empresa ? 'actualizada' : 'creada'} correctamente.
                </div>
            )}
            <SideModal
                ref={ref}
                title={empresa ? 'Editar empresa' : 'Crear empresa'}
                onClose={() => {
                    if (fileInput.current) fileInput.current.value = '';
                    setData('logo', null);
                }}
                footer={
                    <>
                        <button
                            type="button"
                            onClick={close}
                            className="cursor-pointer rounded-xl border border-border px-5 py-3 hover:bg-background"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            form={formId}
                            disabled={processing}
                            className="cursor-pointer rounded-xl bg-primary px-5 py-3 text-surface hover:bg-primary-dark disabled:cursor-wait disabled:opacity-60"
                        >
                            {processing ? 'Guardando…' : empresa ? 'Guardar cambios' : 'Guardar empresa'}
                        </button>
                    </>
                }
            >
                <form
                    id={formId}
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (processing) return;
                        const url = tabs['organizacion/empresas/Index'].url;
                        const options = { preserveScroll: true, onSuccess: close };
                        if (empresa) put(`${url}/${empresa.id}`, options);
                        else post(url, options);
                    }}
                    className="space-y-6 text-sm font-semibold"
                >
                    <label className="block">
                        Razón social <span className="text-primary">*</span>
                        <input
                            name="razon_social"
                            value={data.razon_social}
                            onChange={(e) => setData('razon_social', e.target.value)}
                            required
                            maxLength={200}
                            placeholder="Nombre legal de la empresa"
                            className={field}
                        />
                        {errors.razon_social && (
                            <span role="alert" className="mt-1 block text-danger">
                                {errors.razon_social}
                            </span>
                        )}
                    </label>
                    <label className="block">
                        NIT <span className="text-primary">*</span>
                        <input
                            name="nit"
                            value={data.nit}
                            onChange={(e) => setData('nit', e.target.value)}
                            required
                            maxLength={20}
                            placeholder="Número de identificación tributaria"
                            className={field}
                        />
                        {errors.nit && (
                            <span role="alert" className="mt-1 block text-danger">
                                {errors.nit}
                            </span>
                        )}
                    </label>
                    <label className="block">
                        Nombre comercial <span className="font-normal text-muted">(opcional)</span>
                        <input
                            name="nombre_comercial"
                            value={data.nombre_comercial}
                            onChange={(e) => setData('nombre_comercial', e.target.value)}
                            maxLength={150}
                            placeholder="Nombre con el que opera"
                            className={field}
                        />
                        {errors.nombre_comercial && (
                            <span role="alert" className="mt-1 block text-danger">
                                {errors.nombre_comercial}
                            </span>
                        )}
                    </label>
                    <label className="block">
                        Logo <span className="font-normal text-muted">(opcional)</span>
                        <input
                            type="file"
                            name="logo"
                            ref={fileInput}
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => {
                                clearErrors('logo');
                                setData({ ...data, logo: e.target.files?.[0] ?? null, quitar_logo: false });
                            }}
                            className="mt-2 block w-full cursor-pointer truncate rounded-xl border border-dashed border-primary-border bg-primary-soft/50 p-3 font-normal text-muted file:mr-3 file:cursor-pointer file:rounded-lg file:bg-primary-tint file:px-3 file:py-2 file:font-semibold file:text-link"
                        />
                        <span className="mt-1 block font-normal text-muted">PNG, JPG o WebP · Máximo 2 MB</span>
                        {errors.logo && (
                            <span role="alert" className="mt-1 block text-danger">
                                {errors.logo}
                            </span>
                        )}
                    </label>
                    {data.quitar_logo && (
                        <p className="text-muted">
                            El logo se quitará al guardar.{' '}
                            <button
                                type="button"
                                className="cursor-pointer text-link"
                                onClick={() => setData('quitar_logo', false)}
                            >
                                Deshacer
                            </button>
                        </p>
                    )}
                    {preview && (
                        <div className="flex items-center gap-3">
                            <img
                                alt="Vista previa del logo"
                                className="size-16 rounded-lg border border-border object-contain"
                                src={preview}
                            />
                            <button
                                type="button"
                                className="cursor-pointer text-link"
                                onClick={() => {
                                    if (fileInput.current) fileInput.current.value = '';
                                    setData({ ...data, logo: null, quitar_logo: !data.logo && !!empresa?.logo_url });
                                    clearErrors('logo');
                                }}
                            >
                                {data.logo && empresa?.logo_url ? 'Descartar cambio' : 'Quitar logo'}
                            </button>
                        </div>
                    )}
                    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border p-4">
                        Empresa activa
                        <input
                            type="checkbox"
                            role="switch"
                            name="activa"
                            checked={data.activa}
                            onChange={(e) => setData('activa', e.target.checked)}
                            className="peer sr-only"
                        />
                        <span className="w-11 rounded-full bg-muted p-0.5 transition-colors after:block after:size-5 after:rounded-full after:bg-surface after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-focus peer-focus-visible:ring-offset-2" />
                        {errors.activa && (
                            <span role="alert" className="mt-1 block text-danger">
                                {errors.activa}
                            </span>
                        )}
                    </label>
                </form>
            </SideModal>
        </>
    );
}
