// @vitest-environment happy-dom
import { router } from '@inertiajs/react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vite-plus/test';
import JobTitleDialog from '../../../../resources/js/pages/organization/jobtitles/JobTitleDialog';

const area = {
    id: 7,
    name: 'POSVENTA',
    description: null,
    active: true,
    departments: [{ id: 5, area_id: 7, name: 'TALLER', active: true, description: null }],
};

const areas = [area, { ...area, id: 8, name: 'GERENCIA', departments: [] }];
function select(element: HTMLSelectElement, value: string) {
    flushSync(() => {
        element.value = value;
        element.dispatchEvent(new Event('change', { bubbles: true }));
    });
}

test('formats the new job title and submits an inactive status', () => {
    const request = vi.spyOn(router, 'post').mockImplementation(() => {});
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    try {
        flushSync(() => root.render(<JobTitleDialog areas={areas} />));
        const areaSelect = container.querySelector<HTMLSelectElement>('select[name=area_id]')!;
        const department = container.querySelector<HTMLSelectElement>('select[name=department_id]')!;
        expect(department.disabled).toBe(true);
        select(areaSelect, '7');
        select(department, '5');
        expect(department.value).toBe('5');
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
            '/organizacion/cargos',
            { area_id: 7, department_id: 5, name: 'GESTIÓN HUMANA', description: 'Área de GP.', active: false },
            expect.anything(),
        );
    } finally {
        root.unmount();
        container.remove();
        request.mockRestore();
    }
});

test('loads an existing job title and submits its update route', () => {
    const request = vi.spyOn(router, 'put').mockImplementation(() => {});
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    try {
        const jobTitle = { id: 9, area_id: 7, department_id: 5, name: 'TALLER', description: null, active: false };
        flushSync(() => root.render(<JobTitleDialog areas={areas} jobTitle={jobTitle} />));
        expect(container.querySelector('h2')?.textContent).toBe('Editar cargo');
        const department = container.querySelector<HTMLSelectElement>('select[name=department_id]')!;
        expect(department.value).toBe('5');
        select(container.querySelector<HTMLSelectElement>('select[name=area_id]')!, '8');
        expect(department.value).toBe('');
        expect(department.options.length).toBe(1);
        expect(container.querySelector<HTMLInputElement>('[role=switch]')?.checked).toBe(false);
        flushSync(() =>
            container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
        );
        expect(request).toHaveBeenCalledWith(
            '/organizacion/cargos/9',
            { area_id: 8, department_id: null, name: 'TALLER', description: '', active: false },
            expect.anything(),
        );
    } finally {
        root.unmount();
        container.remove();
        request.mockRestore();
    }
});
