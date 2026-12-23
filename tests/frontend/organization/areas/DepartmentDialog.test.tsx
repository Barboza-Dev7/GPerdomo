// @vitest-environment happy-dom
import { router } from '@inertiajs/react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vite-plus/test';
import DepartmentDialog from '../../../../resources/js/pages/organization/areas/DepartmentDialog';

const area = { id: 7, name: 'POSVENTA', description: null, active: true, departments: [] };

test('formats the new department and submits an inactive status', () => {
    const request = vi.spyOn(router, 'post').mockImplementation(() => {});
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    try {
        flushSync(() => root.render(<DepartmentDialog area={area} />));
        expect(container.querySelector<HTMLInputElement>('input[readonly]')?.value).toBe('POSVENTA');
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
            '/organizacion/areas/7/departamentos',
            { name: 'GESTIÓN HUMANA', description: 'Área de GP.', active: false },
            expect.anything(),
        );
    } finally {
        root.unmount();
        container.remove();
        request.mockRestore();
    }
});

test('loads an existing department and submits its update route', () => {
    const request = vi.spyOn(router, 'put').mockImplementation(() => {});
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    try {
        const department = { id: 5, area_id: 7, name: 'TALLER', description: null, active: false };
        flushSync(() => root.render(<DepartmentDialog area={area} department={department} />));
        expect(container.querySelector('h2')?.textContent).toBe('Editar departamento');
        expect(container.querySelector<HTMLInputElement>('[role=switch]')?.checked).toBe(false);
        flushSync(() =>
            container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
        );
        expect(request).toHaveBeenCalledWith(
            '/organizacion/areas/7/departamentos/5',
            { name: 'TALLER', description: '', active: false },
            expect.anything(),
        );
    } finally {
        root.unmount();
        container.remove();
        request.mockRestore();
    }
});
