// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vite-plus/test';
import { optimizeImage } from '../../../resources/js/services/images/optimize';
import type { ImageResult } from '../../../resources/js/services/images/types';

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

async function runJob(width: number, height: number, encode: () => Promise<Blob>) {
    const close = vi.fn();
    vi.stubGlobal('createImageBitmap', async () => ({ width, height, close }));
    vi.stubGlobal(
        'OffscreenCanvas',
        class {
            getContext() {
                return { drawImage: vi.fn() };
            }
            convertToBlob = encode;
        },
    );
    const postMessage = vi.fn();
    vi.stubGlobal('self', { postMessage });
    vi.resetModules();
    await import('../../../resources/js/services/images/optimize.worker');
    await self.onmessage!(new MessageEvent('message', { data: { file, options } }));
    expect(close).toHaveBeenCalledOnce();
    return postMessage.mock.calls[0][0] as ImageResult;
}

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
