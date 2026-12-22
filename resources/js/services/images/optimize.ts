import workerUrl from './optimize.worker.ts?worker&url';
import type { Crop, ImageOptions, ImageResult, OptimizedImage } from './types';

export function validateOriginal(file: File, options: ImageOptions) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
        throw new Error('Selecciona una imagen JPG, PNG o WebP.');
    if (file.size > options.maxFileSizeMB * 1024 ** 2)
        throw new Error(`La imagen original supera los ${options.maxFileSizeMB} MB.`);
}

export async function optimizeImage(
    file: File,
    options: ImageOptions,
    signal: AbortSignal,
    crop?: Crop,
): Promise<OptimizedImage> {
    signal.throwIfAborted();
    validateOriginal(file, options);
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') {
        throw new Error(
            'Este navegador no admite la optimización de imágenes. Prueba con una versión reciente de Chrome o Edge.',
        );
    }

    // Vite serves the worker from a different origin during local development.
    const source = new URL(workerUrl, window.location.href);
    const bootstrap =
        source.origin === window.location.origin
            ? null
            : URL.createObjectURL(new Blob([`import ${JSON.stringify(source.href)};`], { type: 'text/javascript' }));
    let worker: Worker | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let abort: (() => void) | undefined;
    try {
        return await new Promise<OptimizedImage>((resolve, reject) => {
            worker = new Worker(bootstrap ?? source, { type: 'module' });
            abort = () => reject(signal.reason);
            signal.addEventListener('abort', abort);
            timer = setTimeout(
                () => reject(new Error('La optimización tardó demasiado. Intenta con otra imagen.')),
                60000,
            );
            worker.onmessage = ({ data }: MessageEvent<ImageResult>) => {
                if ('error' in data) reject(new Error(data.error));
                else resolve(data);
            };
            worker.onerror = () => reject(new Error('No se pudo iniciar la optimización de la imagen.'));
            worker.onmessageerror = () => reject(new Error('No se pudo recibir la imagen optimizada.'));
            worker.postMessage({ file, options, crop });
        });
    } finally {
        clearTimeout(timer);
        if (abort) signal.removeEventListener('abort', abort);
        worker?.terminate();
        if (bootstrap) URL.revokeObjectURL(bootstrap);
    }
}
