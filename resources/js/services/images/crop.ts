import type { Crop, ImageOptions } from './types';

export interface Dimensions {
    width: number;
    height: number;
}

export function positionCrop(image: Dimensions, size: Dimensions, x: number, y: number): Crop {
    return {
        x: Math.min(image.width - size.width, Math.max(0, Math.round(x))),
        y: Math.min(image.height - size.height, Math.max(0, Math.round(y))),
        width: size.width,
        height: size.height,
    };
}

// Whole multiples keep both dimensions in the exact ratio after rounding.
export function fitRatio(image: Dimensions, [w, h]: readonly [number, number], zoom = 1): Dimensions {
    const units = Math.floor(Math.min(image.width / w, image.height / h) / zoom);
    return { width: units * w, height: units * h };
}

export function outputSize(source: Dimensions, { maxSize, cropRatio }: ImageOptions): Dimensions {
    if (cropRatio) {
        return fitRatio(
            { width: Math.min(source.width, maxSize), height: Math.min(source.height, maxSize) },
            cropRatio,
        );
    }
    const scale = Math.min(1, maxSize / Math.max(source.width, source.height));
    return {
        width: Math.max(1, Math.round(source.width * scale)),
        height: Math.max(1, Math.round(source.height * scale)),
    };
}
