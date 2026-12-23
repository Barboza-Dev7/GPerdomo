import { router, useForm } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import Switch from '../../../components/Forms/Switch';
import { FieldError } from '../../../components/Forms/TextField';
import Button from '../../../components/UI/Button';
import Icon from '../../../components/UI/Icon';
import type { BranchConfiguration, SettingOption } from './types';

const groups = [
    { key: 'areas', title: 'Áreas habilitadas', label: 'Áreas', icon: 'layers' },
    { key: 'brands', title: 'Marcas asociadas', label: 'Marcas', icon: 'tag' },
] as const;

function selected(options: SettingOption[]) {
    return options.filter((item) => item.active && item.selected).map((item) => item.id);
}

function selection(settings: BranchConfiguration) {
    return { areas: selected(settings.areas), brands: selected(settings.brands) };
}

const card = 'min-w-0 rounded-[1em] border border-border/60 bg-surface p-[1.3em] shadow-[0_3px_8px] shadow-navy/8';

export default function BranchSettings({ settings, url }: { settings: BranchConfiguration; url: string }) {
    const form = useRef<HTMLFormElement>(null);
    const { data, setData, isDirty, processing, patch, errors, clearErrors, setDefaults, recentlySuccessful } = useForm(
        selection(settings),
    );

    useEffect(() => {
        if (!isDirty) return;
        const off = router.on('before', (event) => {
            if (form.current?.closest('[hidden]')) return;
            const { method, url: target } = event.detail.visit;
            if (method === 'patch' && target.pathname === url) return;
            if (!window.confirm('Hay cambios sin guardar en la configuración. ¿Quieres salir y descartarlos?')) {
                event.preventDefault();
            }
        });
        const warn = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = true;
        };
        window.addEventListener('beforeunload', warn);
        return () => {
            off();
            window.removeEventListener('beforeunload', warn);
        };
    }, [isDirty, url]);

    function restore(source: BranchConfiguration) {
        const values = selection(source);
        setData(values);
        setDefaults(values);
        clearErrors();
    }

    return (
        <form
            ref={form}
            className="space-y-[1.2em]"
            onSubmit={(event) => {
                event.preventDefault();
                if (!isDirty || processing) return;
                patch(url, {
                    preserveScroll: true,
                    onSuccess: (page) => restore(page.props.settings as BranchConfiguration),
                });
            }}
        >
            <div className="grid gap-[1.2em] @3xl:grid-cols-2">
                {groups.map(({ key, title, icon }) => {
                    const options = settings[key];
                    const active = options.filter((item) => item.active);
                    return (
                        <section key={key} className={card}>
                            <div className="mb-[1em] flex items-center gap-3">
                                <span className="grid size-[2.6em] place-items-center rounded-xl bg-primary-tint text-primary">
                                    <Icon name={icon} className="size-[1.4em]" />
                                </span>
                                <h2 className="flex-1 text-[1.18em] font-extrabold tracking-tight">{title}</h2>
                                <span className="rounded-lg bg-primary-soft px-3 py-1 text-sm font-bold text-link">
                                    {data[key].length} de {active.length}
                                </span>
                            </div>
                            <div className="space-y-2 text-[0.94em] font-semibold">
                                {options.map((item) => (
                                    <Switch
                                        key={item.id}
                                        name={`${key}-${item.id}`}
                                        disabled={!item.active || processing}
                                        checked={item.active ? data[key].includes(item.id) : item.selected}
                                        label={
                                            <span className="flex min-w-0 items-center gap-3 wrap-anywhere">
                                                <Icon name={icon} className="size-[1.2em] shrink-0 text-primary" />
                                                <span>
                                                    {item.name}
                                                    {!item.active && (
                                                        <small className="block font-normal text-muted">
                                                            Inactiva en el catálogo
                                                        </small>
                                                    )}
                                                </span>
                                            </span>
                                        }
                                        onChange={(checked) => {
                                            const next = active.filter((entry) =>
                                                entry.id === item.id ? checked : data[key].includes(entry.id),
                                            );
                                            setData(
                                                key,
                                                next.map((entry) => entry.id),
                                            );
                                            clearErrors(key);
                                        }}
                                    />
                                ))}
                                {!options.length && (
                                    <p className="font-normal text-muted">Sin opciones activas en el catálogo.</p>
                                )}
                            </div>
                            <FieldError error={errors[key]} />
                        </section>
                    );
                })}
            </div>
            <section className={card} aria-live="polite">
                <h2 className="mb-3 font-extrabold">Configuración resultante</h2>
                <dl className="grid gap-4 @3xl:grid-cols-2">
                    {groups.map(({ key, label }) => (
                        <div key={key} className="flex min-w-0 flex-wrap items-center gap-2 text-[0.9em]">
                            <dt className="mr-1 font-semibold text-muted">{label}</dt>
                            {settings[key]
                                .filter((item) => item.active && data[key].includes(item.id))
                                .map((item) => (
                                    <dd
                                        key={item.id}
                                        className="rounded-lg bg-primary-tint px-2.5 py-1 font-bold wrap-anywhere text-link"
                                    >
                                        {item.name}
                                    </dd>
                                ))}
                            {!data[key].length && <dd className="text-muted">Ninguna</dd>}
                        </div>
                    ))}
                </dl>
            </section>
            <div className="flex flex-wrap items-center justify-end gap-3 text-[0.9em] font-bold">
                <span role="status" className="mr-auto font-medium text-muted">
                    {isDirty ? 'Cambios sin guardar' : recentlySuccessful && 'Configuración guardada correctamente.'}
                </span>
                <Button
                    disabled={!isDirty || processing}
                    onClick={() => restore(settings)}
                    className="disabled:cursor-default disabled:opacity-60"
                >
                    Descartar cambios
                </Button>
                <Button
                    variant="primary"
                    type="submit"
                    disabled={!isDirty || processing}
                    className="disabled:cursor-default!"
                >
                    {processing ? 'Guardando…' : 'Guardar configuración'}
                </Button>
            </div>
        </form>
    );
}
