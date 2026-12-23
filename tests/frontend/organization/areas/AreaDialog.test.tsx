// @vitest-environment happy-dom
import { router } from '@inertiajs/react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vite-plus/test';
import AreaDialog from '../../../../resources/js/pages/organization/areas/AreaDialog';

test('formats the new area and submits an inactive status', () => {
    const request = vi.spyOn(router, 'post').mockImplementation(() => {});
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    try {
        flushSync(() => root.render(<AreaDialog onSaved={() => {}} />));
        const name = container.querySelector<HTMLInputElement>('input[name=name]')!;
        const description = container.querySelector('textarea')!;
        const active = container.querySelector<HTMLInputElement>('[role=switch]')!;
        expect(active.checked).toBe(true);
        flushSync(() => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(name, 'gestión  humana');
            name.dispatchEvent(new Event('input', { bubbles: true }));
        });
        flushSync(() => {
            Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(
                description,
                'área de GP...',
            );
            description.dispatchEvent(new Event('input', { bubbles: true }));
        });
        expect(name.value).toBe('GESTIÓN  HUMANA');
        expect(description.value).toBe('Área de GP...');
        flushSync(() => active.click());
        flushSync(() =>
            container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
        );
        expect(request).toHaveBeenCalledWith(
            '/organizacion/areas',
            { name: 'GESTIÓN HUMANA', description: 'Área de GP.', active: false },
            expect.anything(),
        );
    } finally {
        root.unmount();
        container.remove();
        request.mockRestore();
    }
});

test('loads an existing area and submits its update route', () => {
    const request = vi.spyOn(router, 'put').mockImplementation(() => {});
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    try {
        const area = { id: 5, name: 'TALLER', description: null, active: false, departments: [] };
        flushSync(() => root.render(<AreaDialog area={area} onSaved={() => {}} />));
        expect(container.querySelector('h2')?.textContent).toBe('Editar área');
        expect(container.querySelector<HTMLInputElement>('[role=switch]')?.checked).toBe(false);
        flushSync(() =>
            container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
        );
        expect(request).toHaveBeenCalledWith(
            '/organizacion/areas/5',
            { name: 'TALLER', description: '', active: false },
            expect.anything(),
        );
    } finally {
        root.unmount();
        container.remove();
        request.mockRestore();
    }
});
