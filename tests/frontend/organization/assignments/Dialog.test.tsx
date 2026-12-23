// @vitest-environment happy-dom
import { router } from '@inertiajs/react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vite-plus/test';
import AssignmentDialog from '../../../../resources/js/pages/organization/assignments/AssignmentDialog';
import Index from '../../../../resources/js/pages/organization/assignments/Index';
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

test.each(['2026-12-21', today, '2026-12-23'])(
    'only asks for the effective date for a period with past days (%s)',
    (start) => {
        const container = document.createElement('div');
        document.body.append(container);
        const root = createRoot(container);
        const period = {
            id: 1,
            position: 8,
            title: 'Taller',
            start,
            end: '',
            primary: true,
            temporary: false,
            active: true,
            version: '1',
            previous: 0,
        };
        try {
            flushSync(() =>
                root.render(
                    <AssignmentDialog
                        employee={7}
                        catalog={catalog}
                        history={{ jobs: [], today, periods: [period], movements: [] }}
                        dialog={{ action: 'editar', period }}
                        onSaved={vi.fn()}
                        onClose={vi.fn()}
                    />,
                ),
            );
            flushSync(() => container.querySelector<HTMLInputElement>('input[type=checkbox]')!.click());
            expect(!!container.querySelector('input[name=effective]')).toBe(start < today);
        } finally {
            root.unmount();
            container.remove();
        }
    },
);

test('distinguishes branches, departments, positions and job titles with identical labels', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const rows = [1, 2].map((id) => ({
        ...employee,
        id,
        positions: [id],
        name: id === 1 ? 'ANA' : 'LUIS',
        current_assignments: 1,
    }));
    const data = {
        ...catalog,
        companies: [1, 2].map((id) => ({ id, name: 'Empresa ' + id, active: true })),
        branches: [1, 2].map((id) => ({ id, company_id: id, name: 'Centro', active: true })),
        job_titles: [1, 2].map((id) => ({
            ...catalog.job_titles[0],
            id,
            department: 'Taller',
            department_id: id,
            area_id: id,
        })),
        positions: [1, 2].map((id) => ({
            ...position,
            id,
            branch_id: id,
            job_title_id: id,
            coverage: 'empresa' as const,
            companies: [id],
            branches: [id],
        })),
    };
    try {
        flushSync(() => root.render(<Index employees={rows} catalog={data} />));
        for (const label of ['Sede', 'Área', 'Departamento', 'Cargo', 'Puesto', 'Empresa']) {
            const select = container.querySelector<HTMLSelectElement>('select[aria-label="' + label + '"]')!;
            expect(select.options.length).toBe(3);
            for (const value of ['2', '']) {
                flushSync(() => {
                    select.value = value;
                    select.dispatchEvent(new Event('change', { bubbles: true }));
                });
                expect(container.querySelectorAll('tbody tr')).toHaveLength(value ? 1 : 2);
                expect(container.querySelector('tbody')?.textContent).toContain('LUIS');
            }
        }
    } finally {
        root.unmount();
    }
});

test('renders server errors next to their inputs and retains general conflicts', () => {
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    const post = vi.spyOn(router, 'post').mockImplementation(() => {});
    try {
        flushSync(() =>
            root.render(
                <AssignmentDialog
                    employee={7}
                    catalog={catalog}
                    history={{ jobs: [], today, periods: [], movements: [] }}
                    dialog={{ action: 'asignaciones' }}
                    onSaved={vi.fn()}
                    onClose={vi.fn()}
                />,
            ),
        );
        flushSync(() =>
            container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
        );
        flushSync(() => {
            post.mock.calls[0][2]?.onError?.({
                position: 'Puesto ocupado',
                end: 'Fin inválido',
                form: 'Revisa el historial',
            });
        });
        expect(container.querySelector('[name=position]')?.closest('label')?.textContent).toContain('Puesto ocupado');
        expect(container.querySelector('[name=end]')?.closest('label')?.textContent).toContain('Fin inválido');
        expect(container.textContent).toContain('Revisa el historial');
    } finally {
        root.unmount();
        container.remove();
        post.mockRestore();
    }
});
