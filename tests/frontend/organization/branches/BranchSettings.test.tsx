// @vitest-environment happy-dom
import { router } from '@inertiajs/react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vite-plus/test';
import BranchSettings from '../../../../resources/js/pages/organization/branches/BranchSettings';

const url = '/organizacion/sedes/4/configuracion';
const settings = {
    areas: [
        { id: 1, name: 'POSVENTA', active: true, selected: false },
        { id: 2, name: 'COMERCIAL', active: false, selected: true },
    ],
    brands: [{ id: 5, name: 'HERO', active: true, selected: true }],
};

test('previews effective changes, restores the selection and submits both lists', () => {
    const request = vi.spyOn(router, 'patch').mockImplementation(() => {});
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    try {
        flushSync(() => root.render(<BranchSettings settings={settings} url={url} />));
        const [area, locked, brand] = container.querySelectorAll<HTMLInputElement>('input');
        const [discard, save] = container.querySelectorAll('button');
        const summary = () => Array.from(container.querySelectorAll('dd'), (item) => item.textContent).join(',');
        expect(locked.disabled).toBe(true);
        expect(locked.checked).toBe(true);
        expect(save.disabled).toBe(true);
        expect(summary()).toBe('Ninguna,HERO');
        flushSync(() => area.click());
        expect(summary()).toBe('POSVENTA,HERO');
        flushSync(() => discard.click());
        expect(summary()).toBe('Ninguna,HERO');
        expect(save.disabled).toBe(true);
        flushSync(() => brand.click());
        expect(summary()).toBe('Ninguna,Ninguna');
        flushSync(() =>
            container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
        );
        expect(request).toHaveBeenCalledWith(url, { areas: [], brands: [] }, expect.anything());
    } finally {
        root.unmount();
        container.remove();
        request.mockRestore();
    }
});
