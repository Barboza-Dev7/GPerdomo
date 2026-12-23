import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { fitRatio, outputSize, positionCrop, type Dimensions } from '../../services/images/crop';
import type { Crop, ImageOptions } from '../../services/images/types';
import Button from '../UI/Button';
import Icon from '../UI/Icon';

interface Props {
    original: File;
    initial?: Crop;
    options: ImageOptions;
    ratio: readonly [number, number];
    onApply: (crop: Crop) => void;
    onCancel: () => void;
}

export default function ImageCropper({ original, initial, options, ratio, onApply, onCancel }: Props) {
    const dialog = useRef<HTMLDialogElement>(null);
    const title = useId();
    const [url, setUrl] = useState('');
    const [image, setImage] = useState<Dimensions>();
    const [crop, setCrop] = useState<Crop>();
    const [zoom, setZoom] = useState(1);
    const [error, setError] = useState('');
    const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);

    useEffect(() => {
        const modal = dialog.current!;
        const src = URL.createObjectURL(original);
        setUrl(src);
        modal.showModal();
        return () => {
            modal.close();
            URL.revokeObjectURL(src);
        };
    }, [original]);

    function load({ naturalWidth: width, naturalHeight: height }: HTMLImageElement) {
        if (width * height > options.maxMegapixels * 1_000_000) {
            setError(`La imagen supera los ${options.maxMegapixels} megapíxeles.`);
            return;
        }
        const size = { width, height };
        const frame = fitRatio(size, ratio);
        if (!frame.width) {
            setError('La imagen es demasiado pequeña para esta proporción.');
            return;
        }
        setImage(size);
        setZoom(initial ? frame.width / initial.width : 1);
        setCrop(initial ?? positionCrop(size, frame, (width - frame.width) / 2, (height - frame.height) / 2));
    }

    const full = image && fitRatio(image, ratio);
    const output = crop && outputSize(crop, options);
    function changeZoom(value: number) {
        if (!image || !crop) return;
        setZoom(value);
        const next = fitRatio(image, ratio, value);
        setCrop(
            positionCrop(image, next, crop.x + (crop.width - next.width) / 2, crop.y + (crop.height - next.height) / 2),
        );
    }
    function pointer(event: PointerEvent<HTMLDivElement>) {
        if (!image || !crop) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - rect.left) * image.width) / rect.width;
        const y = ((event.clientY - rect.top) * image.height) / rect.height;
        if (event.type === 'pointerdown') {
            if (event.button !== 0 || !event.isPrimary) return;
            event.currentTarget.focus({ preventScroll: true });
            event.currentTarget.setPointerCapture(event.pointerId);
            const inside = x >= crop.x && y >= crop.y && x <= crop.x + crop.width && y <= crop.y + crop.height;
            drag.current = {
                id: event.pointerId,
                dx: inside ? x - crop.x : crop.width / 2,
                dy: inside ? y - crop.y : crop.height / 2,
            };
        }
        const offset = drag.current;
        if (offset?.id === event.pointerId) setCrop(positionCrop(image, crop, x - offset.dx, y - offset.dy));
    }

    return createPortal(
        <dialog
            ref={dialog}
            aria-labelledby={title}
            onCancel={onCancel}
            className="fixed inset-0 m-auto w-[min(92vw,60rem)] overflow-auto rounded-2xl bg-surface text-sm text-navy shadow-2xl backdrop:bg-dialog-overlay/60 backdrop:backdrop-blur-xs"
        >
            <header className="gp-header relative flex items-center justify-between overflow-hidden px-6 py-4 text-surface">
                <h2 id={title} className="text-xl font-extrabold uppercase text-shadow-md text-shadow-navy/80">
                    {options.kind === 'logo' ? 'Recortar logo' : 'Recortar foto'}
                </h2>
                <button
                    type="button"
                    aria-label="Cerrar editor"
                    onClick={onCancel}
                    className="gp-glass cursor-pointer rounded-full p-2"
                >
                    <Icon name="close" />
                </button>
            </header>
            <div className="grid grid-cols-[minmax(0,1fr)_17rem] gap-6 p-6">
                <div className="flex h-[min(50vh,28rem)] items-center justify-center overflow-hidden rounded-xl bg-navy">
                    {error ? (
                        <p role="alert" className="p-6 text-surface">
                            {error}
                        </p>
                    ) : (
                        <div
                            role="group"
                            aria-label="Encuadre. Usa las flechas para moverlo."
                            tabIndex={0}
                            className="relative touch-none overflow-hidden cursor-crosshair select-none focus-visible:outline-2 focus-visible:outline-accent"
                            style={{
                                width: image
                                    ? `min(100%, calc(min(50vh, 28rem) * ${image.width / image.height}))`
                                    : '100%',
                            }}
                            onPointerDown={pointer}
                            onPointerMove={pointer}
                            onLostPointerCapture={() => {
                                drag.current = null;
                            }}
                            onKeyDown={(event) => {
                                if (!image || !crop) return;
                                const step = event.shiftKey ? 10 : 1;
                                const moves: Record<string, number[]> = {
                                    ArrowUp: [0, -step],
                                    ArrowDown: [0, step],
                                    ArrowLeft: [-step, 0],
                                    ArrowRight: [step, 0],
                                };
                                const move = moves[event.key];
                                if (!move) return;
                                event.preventDefault();
                                setCrop(positionCrop(image, crop, crop.x + move[0], crop.y + move[1]));
                            }}
                        >
                            {url && (
                                <img
                                    src={url}
                                    alt="Imagen original"
                                    draggable={false}
                                    onLoad={(e) => load(e.currentTarget)}
                                    onError={() =>
                                        setError('No se pudo abrir la imagen. Selecciona una imagen válida.')
                                    }
                                    className="block w-full"
                                />
                            )}
                            {image && crop && (
                                <div
                                    className="absolute cursor-grab border-2 border-surface shadow-[0_0_0_100vmax] shadow-dialog-overlay/65 active:cursor-grabbing"
                                    style={{
                                        left: (crop.x / image.width) * 100 + '%',
                                        top: (crop.y / image.height) * 100 + '%',
                                        width: (crop.width / image.width) * 100 + '%',
                                        height: (crop.height / image.height) * 100 + '%',
                                    }}
                                >
                                    <div className="absolute inset-x-1/3 inset-y-0 border-x border-surface/45" />
                                    <div className="absolute inset-y-1/3 inset-x-0 border-y border-surface/45" />
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <aside className="space-y-4">
                    <div className="flex items-center justify-between font-bold">
                        Vista previa{' '}
                        <span className="rounded-lg bg-primary-tint px-2 py-1 text-link">{ratio.join(':')}</span>
                    </div>
                    <div
                        className="relative overflow-hidden rounded-xl bg-background"
                        style={{ aspectRatio: ratio.join('/') }}
                    >
                        {image && crop && (
                            <img
                                alt="Resultado del recorte"
                                src={url}
                                draggable={false}
                                className="absolute max-w-none"
                                style={{
                                    width: (image.width / crop.width) * 100 + '%',
                                    left: (-crop.x / crop.width) * 100 + '%',
                                    top: (-crop.y / crop.height) * 100 + '%',
                                }}
                            />
                        )}
                    </div>
                    {output && (
                        <p className="text-center text-muted tabular-nums">
                            {output.width} × {output.height} px
                        </p>
                    )}
                    {full && image && (
                        <div className="space-y-2 border-t border-border pt-4">
                            <label className="block font-semibold">
                                Zoom{' '}
                                <span className="float-right text-link tabular-nums">{Math.round(zoom * 100)} %</span>
                                <input
                                    type="range"
                                    min={1}
                                    max={Math.min(4, full.width / ratio[0])}
                                    step={0.01}
                                    value={zoom}
                                    onChange={(e) => changeZoom(e.target.valueAsNumber)}
                                    className="mt-3 w-full cursor-pointer accent-primary"
                                />
                            </label>
                            <button
                                type="button"
                                className="cursor-pointer font-semibold text-link hover:underline"
                                onClick={() => {
                                    setZoom(1);
                                    setCrop(
                                        positionCrop(
                                            image,
                                            full,
                                            (image.width - full.width) / 2,
                                            (image.height - full.height) / 2,
                                        ),
                                    );
                                }}
                            >
                                Restablecer encuadre
                            </button>
                        </div>
                    )}
                    <p className="text-muted">
                        Arrastra el marco o usa las flechas. La zona oscura quedará fuera de la imagen.
                    </p>
                </aside>
            </div>
            <footer className="flex justify-end gap-3 border-t border-border px-6 py-4 font-bold">
                <Button onClick={onCancel}>Cancelar</Button>
                <Button variant="primary" disabled={!crop || !!error} onClick={() => crop && onApply(crop)}>
                    Aplicar recorte
                </Button>
            </footer>
        </dialog>,
        document.body,
    );
}
