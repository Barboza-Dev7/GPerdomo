// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vite-plus/test';
import { optimizeImage } from '../../../resources/js/services/images/optimize';
import { fitRatio, positionCrop, outputSize } from '../../../resources/js/services/images/crop';
import type { Crop, ImageOptions, ImageResult } from '../../../resources/js/services/images/types';

const options = { maxSize: 1920, quality: 0.85, maxFileSizeMB: 5, maxMegapixels: 40, maxOutputMB: 2 };
const file = new File(['photo'], 'original.jpg', { type: 'image/jpeg' });
afterEach(() => vi.unstubAllGlobals());

test('rejects unsupported and oversized originals before starting a worker', async () => {
    const signal = new AbortController().signal;
    await expect(
        optimizeImage(new File(['other'], 'file.pdf', { type: 'application/pdf' }), options, signal),
    ).rejects.toThrow('JPG');
    const large = new File([new Uint8Array(5 * 1024 ** 2 + 1)], 'large.png', { type: 'image/png' });
    await expect(optimizeImage(large, options, signal)).rejects.toThrow('5 MB');
});

test('cancels and releases the worker when closing the modal', async () => {
    const terminate = vi.fn();
    vi.stubGlobal(
        'Worker',
        class {
            postMessage() {}
            terminate = terminate;
        },
    );
    vi.stubGlobal('OffscreenCanvas', class {});
    const controller = new AbortController();
    const task = optimizeImage(file, options, controller.signal);
    controller.abort();
    await expect(task).rejects.toMatchObject({ name: 'AbortError' });
    expect(terminate).toHaveBeenCalledOnce();
});

async function runJob(
    width: number,
    height: number,
    encode: () => Promise<Blob>,
    crop?: Crop,
    drawImage = vi.fn(),
    jobOptions: ImageOptions = crop ? { ...options, cropRatio: [16, 9] } : options,
) {
    const close = vi.fn();
    vi.stubGlobal('createImageBitmap', async () => ({ width, height, close }));
    vi.stubGlobal(
        'OffscreenCanvas',
        class {
            getContext() {
                return { drawImage };
            }
            convertToBlob = encode;
        },
    );
    const postMessage = vi.fn();
    vi.stubGlobal('self', { postMessage });
    vi.resetModules();
    await import('../../../resources/js/services/images/optimize.worker');
    await self.onmessage!(new MessageEvent('message', { data: { file, options: jobOptions, crop } }));
    expect(close).toHaveBeenCalledOnce();
    return postMessage.mock.calls[0][0] as ImageResult;
}

test('keeps the frame inside a portrait and preserves exact 16:9 output at every zoom', () => {
    const image = { width: 1081, height: 1921 };
    const cropRatio = [16, 9] as const;
    for (const zoom of [1, 1.5, 2.08, 4]) {
        const size = fitRatio(image, cropRatio, zoom);
        const crop = positionCrop(image, size, -300, 2500);
        expect(crop.x).toBe(0);
        expect(crop.y + crop.height).toBe(image.height);
        expect(crop.width * 9).toBe(crop.height * 16);
        expect(outputSize(crop, { ...options, cropRatio })).toEqual(size);
    }
});

test('draws the selected part of the original directly into the final canvas', async () => {
    const draw = vi.fn();
    const crop = { x: 480, y: 360, width: 2560, height: 1440 };
    const encode = vi.fn().mockResolvedValue(new Blob(['photo'], { type: 'image/webp' }));
    const result = await runJob(4000, 3000, encode, crop, draw);
    expect(draw).toHaveBeenCalledWith(
        expect.objectContaining({ width: 4000, height: 3000 }),
        480,
        360,
        2560,
        1440,
        0,
        0,
        1920,
        1080,
    );
    expect(result).toMatchObject({ width: 1920, height: 1080 });
    expect(encode).toHaveBeenCalledOnce();
});

test('refuses a frame extending past the original', async () => {
    const encode = vi.fn();
    expect(await runJob(800, 600, encode, { x: 1, y: 0, width: 800, height: 450 })).toMatchObject({
        error: expect.stringContaining('recorte'),
    });
    expect(encode).not.toHaveBeenCalled();
});

test('keeps portrait proportions and only lowers quality when output exceeds 2 MB', async () => {
    const encode = vi
        .fn()
        .mockResolvedValueOnce(new Blob([new Uint8Array(2097153)], { type: 'image/webp' }))
        .mockResolvedValue(new Blob(['small'], { type: 'image/webp' }));
    const result = await runJob(800, 2400, encode);
    expect(result).toMatchObject({ width: 640, height: 1920, file: { name: 'foto.webp', type: 'image/webp' } });
    expect(encode.mock.calls.map(([config]) => config.quality)).toEqual([0.85, 0.75]);
});
test('rejects images above 40 MP before encoding', async () => {
    const encode = vi.fn();
    expect(await runJob(8000, 5001, encode)).toMatchObject({ error: expect.stringContaining('40 megapíxeles') });
    expect(encode).not.toHaveBeenCalled();
});
test('never returns a PNG fallback as WebP', async () => {
    const result = await runJob(200, 200, async () => new Blob(['png'], { type: 'image/png' }));
    expect(result).toMatchObject({ error: expect.stringContaining('WebP') });
});

test('exports a square WebP logo at 90% quality without enlarging small crops', async () => {
    const logo = { ...options, kind: 'logo', cropRatio: [1, 1], maxSize: 1024, quality: 0.9 } as const;
    const encode = vi.fn().mockResolvedValue(new Blob(['logo'], { type: 'image/webp' }));
    const draw = vi.fn();
    const crop = { x: 250, y: 0, width: 1500, height: 1500 };
    const result = await runJob(2000, 1500, encode, crop, draw, logo);
    expect(result).toMatchObject({ width: 1024, height: 1024, file: { name: 'logo.webp', type: 'image/webp' } });
    expect(draw).toHaveBeenCalledWith(expect.anything(), 250, 0, 1500, 1500, 0, 0, 1024, 1024);
    expect(encode).toHaveBeenCalledWith({ type: 'image/webp', quality: 0.9 });
    expect(outputSize({ width: 321, height: 321 }, logo)).toEqual({ width: 321, height: 321 });
    expect(await runJob(2000, 1500, encode, { ...crop, width: 1501 }, draw, logo)).toMatchObject({
        error: expect.stringContaining('recorte'),
    });
    expect(encode).toHaveBeenCalledOnce();
});
