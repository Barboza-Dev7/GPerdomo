export interface ImageOptions {
    maxSize: number;
    quality: number;
    maxFileSizeMB: number;
    maxMegapixels: number;
    maxOutputMB: number;
}

export interface ImageJob {
    file: File;
    options: ImageOptions;
}

export interface OptimizedImage {
    file: File;
    width: number;
    height: number;
    originalSize: number;
}

export type ImageResult = OptimizedImage | { error: string };
