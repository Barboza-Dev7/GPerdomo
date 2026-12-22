import type { ImageJob, ImageResult } from './types';

async function optimize({ file, options }: ImageJob): Promise<ImageResult> {
    const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
    try {
        if (image.width * image.height > options.maxMegapixels * 1_000_000) {
            return { error: `La foto supera los ${options.maxMegapixels} megapíxeles.` };
        }
        const scale = Math.min(1, options.maxSize / Math.max(image.width, image.height));
        const width = Math.max(1, Math.round(image.width * scale));
        const height = Math.max(1, Math.round(image.height * scale));
        const canvas = new OffscreenCanvas(width, height);
        const context = canvas.getContext('2d');
        if (!context) return { error: 'No se pudo preparar la imagen.' };
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, width, height);

        for (let step = 0; step <= 3; step++) {
            const quality = Math.max(0, options.quality - step / 10);
            const blob = await canvas.convertToBlob({ type: 'image/webp', quality });
            if (blob.type !== 'image/webp') return { error: 'El navegador no admite la conversión a WebP.' };
            if (blob.size > 0 && blob.size <= options.maxOutputMB * 1024 ** 2) {
                return {
                    file: new File([blob], 'foto.webp', { type: blob.type }),
                    width,
                    height,
                    originalSize: file.size,
                };
            }
        }
        return { error: `La foto optimizada supera los ${options.maxOutputMB} MB. Prueba con una imagen más pequeña.` };
    } finally {
        image.close();
    }
}

self.onmessage = async ({ data }: MessageEvent<ImageJob>) => {
    try {
        self.postMessage(await optimize(data));
    } catch {
        self.postMessage({ error: 'No se pudo procesar la foto. Comprueba que sea una imagen válida.' });
    }
};
