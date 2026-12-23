import { useForm } from '@inertiajs/react';
import { useEffect, useId, useRef } from 'react';
import FormActions from '../../../components/Forms/FormActions';
import Switch from '../../../components/Forms/Switch';
import TextField, { TextArea } from '../../../components/Forms/TextField';
import { capitalizeFirstLetter, formatDescription } from '../description';
import SideModal from '../../../components/UI/SideModal';
import type { Area } from './types';

interface Props {
    area?: Area;
    onSaved: (id: number | undefined) => void;
}

export default function AreaDialog({ area, onSaved }: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    const formId = useId();
    const { data, setData, post, put, errors, processing, recentlySuccessful, transform } = useForm({
        name: area?.name ?? '',
        description: area?.description ?? '',
        active: area?.active ?? true,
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
                    Área {area ? 'actualizada' : 'creada'} correctamente.
                </div>
            )}
            <SideModal
                ref={ref}
                title={area ? 'Editar área' : 'Nueva área'}
                footer={
                    <FormActions
                        formId={formId}
                        onCancel={close}
                        processing={processing}
                        submitLabel={area ? 'Guardar cambios' : 'Crear área'}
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
                        const url = '/organizacion/areas';
                        if (area) {
                            put(`${url}/${area.id}`, {
                                preserveScroll: true,
                                onSuccess: () => {
                                    onSaved(area.id);
                                    close();
                                },
                            });
                        } else {
                            post(url, {
                                preserveScroll: true,
                                onSuccess: (page) => {
                                    const areas = page.props.areas as Area[];
                                    onSaved(areas.find((item) => item.name === name)?.id);
                                    close();
                                },
                            });
                        }
                    }}
                >
                    <TextField
                        label="Nombre"
                        name="name"
                        value={data.name}
                        required
                        maxLength={100}
                        placeholder="Nombre del área"
                        onChange={(e) => setData('name', e.target.value.toUpperCase())}
                        error={errors.name}
                    />
                    <TextArea
                        label="Descripción"
                        rows={4}
                        name="description"
                        value={data.description}
                        placeholder="Descripción del área"
                        onChange={(e) => setData('description', capitalizeFirstLetter(e.target.value))}
                        onBlur={(e) => setData('description', formatDescription(e.target.value))}
                        error={errors.description}
                    />
                    <Switch
                        name="active"
                        label="Área activa"
                        checked={data.active}
                        onChange={(value) => setData('active', value)}
                        error={errors.active}
                    />
                </form>
            </SideModal>
        </>
    );
}
