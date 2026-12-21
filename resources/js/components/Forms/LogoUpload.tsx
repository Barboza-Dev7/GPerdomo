import { useEffect, useRef, useState } from 'react';
import { FieldLabel, FieldError } from './TextField';
interface Props {
    label: string;
    current?: string;
    file: File | null;
    remove: boolean;
    error?: string;
    onChange: (file: File | null, remove: boolean) => void;
}
export default function LogoUpload({ label, current, file, remove, error, onChange }: Props) {
    const input = useRef<HTMLInputElement>(null);
    const [url, setUrl] = useState('');
    useEffect(() => {
        if (!file) {
            setUrl('');
            return;
        }
        const src = URL.createObjectURL(file);
        setUrl(src);
        return () => URL.revokeObjectURL(src);
    }, [file]);
    const preview = file ? url : remove ? undefined : current;
    return (
        <>
            <label className="block">
                <FieldLabel label={label} />
                <input
                    type="file"
                    name="logo"
                    ref={input}
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(event) => onChange(event.target.files?.[0] ?? null, false)}
                    className="mt-2 block w-full cursor-pointer truncate rounded-xl border border-dashed border-primary-border bg-primary-soft/50 p-3 font-normal text-muted file:mr-3 file:cursor-pointer file:rounded-lg file:bg-primary-tint file:px-3 file:py-2 file:font-semibold file:text-link"
                />
                <span className="mt-1 block font-normal text-muted">PNG, JPG o WebP · Máximo 2 MB</span>

                <FieldError error={error} />
            </label>
            {remove && (
                <p className="text-muted">
                    El logo se quitará al guardar.{' '}
                    <button type="button" className="cursor-pointer text-link" onClick={() => onChange(null, false)}>
                        Deshacer
                    </button>
                </p>
            )}
            {preview && (
                <div className="flex items-center gap-3">
                    <img
                        src={preview}
                        alt="Vista previa del logo"
                        className="aspect-square size-16 shrink-0 rounded-[14%] object-contain"
                    />
                    <button
                        type="button"
                        className="cursor-pointer text-link"
                        onClick={() => {
                            if (input.current) input.current.value = '';
                            onChange(null, !file && !!current);
                        }}
                    >
                        {file && current ? 'Descartar cambio' : 'Quitar logo'}
                    </button>
                </div>
            )}
        </>
    );
}
