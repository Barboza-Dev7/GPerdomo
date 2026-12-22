import { useEffect, useRef, useState } from 'react';
import { optimizeImage, validateOriginal } from '../../services/images/optimize';
import type { Crop, ImageOptions, OptimizedImage } from '../../services/images/types';
import ImageCropper from './ImageCropper';
import { FieldLabel, FieldError } from './TextField';

interface Props {
    label: string;
    options: ImageOptions;
    current?: string;
    file: File | null;
    remove: boolean;
    error?: string;
    busy: boolean;
    disabled: boolean;
    onChange: (file: File | null, remove: boolean) => void;
    onBusy: (busy: boolean) => void;
    onError: (error: string) => void;
}

function fileSize(bytes: number) {
    return bytes >= 1024 ** 2 ? (bytes / 1024 ** 2).toFixed(2) + ' MB' : Math.ceil(bytes / 1024) + ' KB';
}

export default function PhotoUpload({
    label,
    options,
    current,
    file,
    remove,
    error,
    busy,
    disabled,
    onChange,
    onBusy,
    onError,
}: Props) {
    const logo = options.kind === 'logo';
    const job = useRef<AbortController | null>(null);
    const [result, setResult] = useState<(OptimizedImage & { original: File; crop?: Crop }) | null>(null);
    const [editor, setEditor] = useState<{ original: File; initial?: Crop }>();
    const [selectionError, setSelectionError] = useState('');
    const [preview, setPreview] = useState('');
    useEffect(() => () => job.current?.abort(), []);
    useEffect(() => {
        if (!file) return;
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);
    const photo = file ? preview : remove ? undefined : current;
    const removeLabel = logo ? 'Quitar logo' : 'Quitar foto';
    const previewLabel = logo ? 'Vista previa del logo' : 'Vista previa de la foto optimizada';

    function select(input: HTMLInputElement) {
        const original = input.files?.[0];
        if (!original) return;
        input.value = '';
        setSelectionError('');
        try {
            validateOriginal(original, options);
        } catch (reason) {
            setSelectionError(reason instanceof Error ? reason.message : 'Selecciona una imagen válida.');
            return;
        }
        if (options.cropRatio) setEditor({ original });
        else void apply(original);
    }

    async function apply(original: File, crop?: Crop) {
        setEditor(undefined);
        setSelectionError('');
        const controller = new AbortController();
        job.current = controller;
        onBusy(true);
        try {
            const optimized = await optimizeImage(original, options, controller.signal, crop);
            if (controller.signal.aborted) return;
            setResult({ ...optimized, original, crop });
            onChange(optimized.file, false);
        } catch (reason) {
            if (!controller.signal.aborted)
                onError(reason instanceof Error ? reason.message : 'No se pudo optimizar la imagen.');
        } finally {
            if (!controller.signal.aborted) {
                job.current = null;
                onBusy(false);
            }
        }
    }

    return (
        <div className="space-y-3">
            {editor && options.cropRatio && (
                <ImageCropper
                    original={editor.original}
                    initial={editor.initial}
                    ratio={options.cropRatio}
                    options={options}
                    onCancel={() => setEditor(undefined)}
                    onApply={(crop) => void apply(editor.original, crop)}
                />
            )}
            <label className="block">
                <FieldLabel label={label} />
                <input
                    type="file"
                    disabled={disabled || busy}
                    accept="image/jpeg,image/png,image/webp"
                    aria-invalid={!!error || !!selectionError}
                    onChange={(e) => select(e.currentTarget)}
                    className="mt-2 block w-full cursor-pointer truncate rounded-xl border border-dashed border-primary-border bg-primary-soft/50 p-3 font-normal text-muted file:mr-3 file:cursor-pointer file:rounded-lg file:bg-primary-tint file:px-3 file:py-2 file:font-semibold file:text-link"
                />
                <span className="mt-1 block font-normal text-muted">
                    JPG, PNG o WebP de hasta {options.maxFileSizeMB} MB y {options.maxMegapixels} megapíxeles. Se
                    guardará en WebP con un máximo de {options.maxSize} px en el lado más largo.
                    {options.cropRatio && ' Podrás recortar la imagen a ' + options.cropRatio.join(':') + '.'}
                </span>
                <FieldError error={selectionError || error} />
            </label>
            {busy && (
                <p role="status" className="text-link">
                    {logo ? 'Optimizando logo…' : 'Optimizando foto…'}
                </p>
            )}
            {photo && (
                <img
                    src={photo}
                    alt={file || logo ? previewLabel : 'Foto actual'}
                    className={
                        logo
                            ? 'aspect-square size-16 rounded-[14%] object-contain'
                            : 'mx-auto max-h-72 max-w-full rounded-xl object-contain'
                    }
                />
            )}
            {file && result && (
                <div role="status" className="rounded-xl bg-primary-soft p-3">
                    <p className="text-link">
                        {logo ? 'Logo optimizado' : 'Foto optimizada'} · {result.width} × {result.height} px
                    </p>
                    <p className="mt-1 font-normal">
                        Original {fileSize(result.originalSize)} · WebP {fileSize(file.size)}
                        {file.size < result.originalSize &&
                            ` · ${Math.floor((1 - file.size / result.originalSize) * 100)} % menos`}
                    </p>
                </div>
            )}
            {file && result?.crop && !busy && (
                <button
                    type="button"
                    disabled={disabled}
                    className="mr-5 cursor-pointer text-link hover:underline"
                    onClick={() => setEditor({ original: result.original, initial: result.crop })}
                >
                    Ajustar recorte
                </button>
            )}
            {remove && (
                <p className="text-muted">
                    {logo ? 'El logo se quitará al guardar.' : 'La foto se quitará al guardar.'}{' '}
                    <button
                        type="button"
                        disabled={disabled || busy}
                        className="cursor-pointer text-link hover:underline"
                        onClick={() => onChange(null, false)}
                    >
                        Deshacer
                    </button>
                </p>
            )}
            {(photo || file || error) && !busy && (
                <button
                    type="button"
                    className="cursor-pointer text-link hover:underline"
                    disabled={disabled || busy}
                    onClick={() => {
                        setResult(null);
                        setSelectionError('');
                        onChange(null, !file && !error && !!current);
                    }}
                >
                    {error || (file && current) ? 'Descartar cambio' : removeLabel}
                </button>
            )}
        </div>
    );
}
