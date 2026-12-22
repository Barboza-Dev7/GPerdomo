// @vitest-environment happy-dom
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test } from 'vite-plus/test';
import Organization from '../../../../resources/js/pages/organization/Index';
import Employees from '../../../../resources/js/pages/organization/employees/Index';

test('opens the employee catalog from both organization cards', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    try {
        flushSync(() => root.render(<Organization totalCompanies={0} totalBrands={0} totalBranches={0} />));
        expect(container.querySelectorAll('a[href="/organizacion/empleados"]')).toHaveLength(2);
        flushSync(() =>
            root.render(
                <Employees
                    employees={[]}
                    catalog={{ positions: [], companies: [], branches: [], job_titles: [], branch_areas: [] }}
                />,
            ),
        );
        const create = container.querySelector<HTMLButtonElement>('header button');
        expect(create?.textContent).toContain('Nuevo empleado');
        expect(create?.disabled).toBe(false);
        expect(container.querySelectorAll('select:not([disabled])')).toHaveLength(7);
        expect(container.querySelector('tbody')?.textContent).toContain('Aún no hay empleados registrados.');
    } finally {
        root.unmount();
    }
});

test('displays a photo or a user icon beside the name and counts active assignments', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const employee = {
        id: 1,
        name: 'ANA',
        document_number: '00123',
        active: true,
        position: null,
        job_title: null,
        company: null,
        branch: null,
        primary: false,
        current_assignments: 0,
    };
    try {
        flushSync(() =>
            root.render(
                <Employees
                    employees={[
                        employee,
                        {
                            ...employee,
                            id: 2,
                            name: 'LUIS',
                            document_number: '456',
                            photo_url: '/foto.webp',
                            position: 'TÉCNICO 01',
                            job_title: 'TÉCNICO',
                            primary: true,
                            current_assignments: 2,
                        },
                    ]}
                />,
            ),
        );
        expect(container.querySelector('thead th:nth-child(2)')?.textContent).toBe('Número de documento');
        expect(container.querySelector('tbody tr td:nth-child(2)')?.textContent).toBe('00123');
        const names = container.querySelectorAll('tbody th');
        expect(names[0].querySelector('svg')).toBeTruthy();
        expect(names[1].querySelector('img')?.getAttribute('src')).toBe('/foto.webp');
        expect(names[1].textContent).toContain('LUIS');
        expect(Array.from(container.querySelectorAll('dd'), (item) => item.textContent)).toEqual(['2', '1', '1', '1']);
    } finally {
        root.unmount();
    }
});
