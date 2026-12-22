export interface ImageOptions {
    kind?: 'photo' | 'logo';
    cropRatio?: readonly [number, number];
    maxSize: number;
    quality: number;
    maxFileSizeMB: number;
    maxMegapixels: number;
    maxOutputMB: number;
}

export interface Crop {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface ImageJob {
    file: File;
    options: ImageOptions;
    crop?: Crop;
}

export interface OptimizedImage {
    file: File;
    width: number;
    height: number;
    originalSize: number;
}

export type ImageResult = OptimizedImage | { error: string };
