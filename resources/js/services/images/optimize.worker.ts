import { outputSize } from './crop';
import type { ImageJob, ImageResult } from './types';

async function optimize({ file, options, crop }: ImageJob): Promise<ImageResult> {
    const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
    try {
        if (image.width * image.height > options.maxMegapixels * 1_000_000) {
            return { error: `La imagen supera los ${options.maxMegapixels} megapíxeles.` };
        }
        const source = crop ?? { x: 0, y: 0, width: image.width, height: image.height };
        const ratio = options.cropRatio;
        if (
            source.x < 0 ||
            source.y < 0 ||
            source.width <= 0 ||
            source.height <= 0 ||
            source.x + source.width > image.width ||
            source.y + source.height > image.height ||
            (ratio && source.width * ratio[1] !== source.height * ratio[0])
        ) {
            return { error: 'El recorte no es válido. Vuelve a ajustar la imagen.' };
        }
        const { width, height } = outputSize(source, options);
        const canvas = new OffscreenCanvas(width, height);
        const context = canvas.getContext('2d');
        if (!context) return { error: 'No se pudo preparar la imagen.' };
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, source.x, source.y, source.width, source.height, 0, 0, width, height);

        for (let step = 0; step <= 3; step++) {
            const quality = Math.max(0, options.quality - step / 10);
            const blob = await canvas.convertToBlob({ type: 'image/webp', quality });
            if (blob.type !== 'image/webp') return { error: 'El navegador no admite la conversión a WebP.' };
            if (blob.size > 0 && blob.size <= options.maxOutputMB * 1024 ** 2) {
                return {
                    file: new File([blob], options.kind === 'logo' ? 'logo.webp' : 'foto.webp', { type: blob.type }),
                    width,
                    height,
                    originalSize: file.size,
                };
            }
        }
        return {
            error: `La imagen optimizada supera los ${options.maxOutputMB} MB. Prueba con una imagen más pequeña.`,
        };
    } finally {
        image.close();
    }
}

self.onmessage = async ({ data }: MessageEvent<ImageJob>) => {
    try {
        self.postMessage(await optimize(data));
    } catch {
        self.postMessage({ error: 'No se pudo procesar la imagen. Comprueba que sea una imagen válida.' });
    }
};
