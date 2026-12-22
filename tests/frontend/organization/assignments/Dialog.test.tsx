// @vitest-environment happy-dom
import { router } from '@inertiajs/react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vite-plus/test';
import History from '../../../../resources/js/pages/organization/assignments/History';
import type { Catalog, Position } from '../../../../resources/js/pages/organization/positions/types';

const employee = { id: 7, name: 'ANA', document_number: '003', active: true, current_assignments: 0 };
const position: Position = {
    id: 8,
    name: 'TALLER 1',
    coverage: 'grupo',
    active: true,
    parent_id: null,
    company_id: null,
    branch_id: null,
    job_title_id: 3,
    companies: [],
    branches: [],
    description: null,
};
const today = '2026-12-22';
const catalog: Catalog = {
    companies: [{ id: 1, name: 'SERVIMOTOS', active: true }],
    branches: [],
    branch_areas: [],
    job_titles: [{ id: 3, name: 'MECÁNICO', area: 'TALLER', area_id: 4, department: null, active: true }],
    positions: [
        position,
        {
            ...position,
            id: 9,
            name: 'TALLER 2',
            reservations: [{ start: '2027-01-01', end: '', current: false, name: 'LUIS' }],
        },
    ],
};
for (const hired of [true, false]) {
    test(
        hired
            ? 'opens a preselected free position and excludes future reservations'
            : 'asks for employment before the first assignment',
        () => {
            const post = vi.spyOn(router, 'post').mockImplementation(() => {});
            const container = document.createElement('div');
            document.body.append(container);
            const root = createRoot(container);
            try {
                const jobs = hired ? [{ id: 12, start: today, end: '', company: 'SERVIMOTOS', reason: '' }] : [];
                flushSync(() =>
                    root.render(
                        <History
                            create
                            position={8}
                            employee={employee}
                            catalog={catalog}
                            history={{ jobs, today, periods: [], movements: [] }}
                        />,
                    ),
                );
                const select = container.querySelector<HTMLSelectElement>(
                    hired ? 'dialog select[name=position]' : 'dialog select[name=company]',
                )!;
                if (hired) {
                    expect(select.value).toBe('8');
                    expect(select.textContent).not.toContain('TALLER 2');
                    expect(container.querySelector('dialog')?.textContent).toContain('Principal');
                } else {
                    expect(select.name).toBe('company');
                    flushSync(() => {
                        select.value = '1';
                        select.dispatchEvent(new Event('change', { bubbles: true }));
                    });
                }
                flushSync(() =>
                    container
                        .querySelector('dialog form')!
                        .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
                );
                expect(post).toHaveBeenCalledWith(
                    '/organizacion/empleados/7/' + (hired ? 'asignaciones' : 'vinculaciones'),
                    expect.objectContaining(hired ? { position: 8, start: today } : { company: 1, start: today }),
                    expect.anything(),
                );
            } finally {
                root.unmount();
                container.remove();
                vi.restoreAllMocks();
            }
        },
    );
}
