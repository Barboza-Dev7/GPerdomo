// @vitest-environment happy-dom
import { router } from '@inertiajs/react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vite-plus/test';
import Positions from '../../../../resources/js/pages/organization/positions/Index';
import type { Catalog } from '../../../../resources/js/pages/organization/positions/types';

const catalog: Catalog = {
    companies: [
        { id: 1, name: 'UNO', active: true },
        { id: 2, name: 'DOS', active: true },
    ],
    branches: [{ id: 3, company_id: 1, name: 'NORTE', active: true }],
    job_titles: [
        { id: 4, name: 'TÉCNICO', area_id: 6, area: 'TALLER', department: null, active: true },
        { id: 7, name: 'ASESOR', area_id: 8, area: 'VENTAS', department: null, active: true },
    ],
    branch_areas: [{ branch_id: 3, area_id: 6 }],
    positions: [
        {
            id: 5,
            name: 'TÉCNICO 01',
            company_id: 1,
            branch_id: 3,
            job_title_id: 4,
            parent_id: null,
            active: true,
            description: null,
            coverage: 'empresa',
            companies: [1],
            branches: [3],
        },
    ],
};

function mount() {
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    flushSync(() => root.render(<Positions catalog={catalog} />));
    function select(name: string, value: string) {
        const field = container.querySelector<HTMLSelectElement>('dialog select[name=' + name + ']')!;
        flushSync(() => {
            field.value = value;
            field.dispatchEvent(new Event('change', { bubbles: true }));
        });
    }
    function input(name: string, value: string) {
        const field = container.querySelector<HTMLInputElement>('dialog input[name=' + name + ']')!;
        flushSync(() => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, value);
            field.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }
    function submit() {
        flushSync(() =>
            container
                .querySelector('dialog form')!
                .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
        );
    }
    return {
        container,
        select,
        input,
        submit,
        cleanup: () => {
            root.unmount();
            container.remove();
            vi.restoreAllMocks();
        },
    };
}

test('creates numbered positions with the base branch and skips existing names', () => {
    const request = vi.spyOn(router, 'post').mockImplementation(() => {});
    const { container, select, input, submit, cleanup } = mount();
    try {
        flushSync(() => container.querySelector<HTMLButtonElement>('header button')!.click());
        select('company_id', '1');
        select('branch_id', '3');
        expect(container.querySelector('select[name=job_title_id]')?.textContent).not.toContain('ASESOR');
        select('job_title_id', '4');
        input('name', 'técnico');
        input('quantity', '2');
        expect(container.querySelector('dialog')?.textContent).toContain('TÉCNICO 03');
        submit();
        expect(request).toHaveBeenCalledWith(
            '/organizacion/puestos',
            expect.objectContaining({
                name: 'TÉCNICO',
                quantity: 2,
                confirmed: ['TÉCNICO 02', 'TÉCNICO 03'],
                companies: [1],
                branches: [3],
                job_title_id: 4,
            }),
            expect.anything(),
        );
    } finally {
        cleanup();
    }
});
test('restores the base and coverage when editing and excludes the position itself', () => {
    const request = vi.spyOn(router, 'put').mockImplementation(() => {});
    const { container, submit, cleanup } = mount();
    try {
        flushSync(() => container.querySelector<HTMLButtonElement>('tbody button')!.click());
        expect(container.querySelector<HTMLSelectElement>('select[name=branch_id]')?.value).toBe('3');
        expect(container.querySelectorAll('select[name=parent_id] option')).toHaveLength(1);
        expect(container.querySelector('input[name=quantity]')).toBeNull();
        submit();
        expect(request).toHaveBeenCalledWith(
            '/organizacion/puestos/5',
            expect.objectContaining({ branches: [3], companies: [1], name: 'TÉCNICO 01' }),
            expect.anything(),
        );
    } finally {
        cleanup();
    }
});
