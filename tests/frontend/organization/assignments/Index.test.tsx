// @vitest-environment happy-dom
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test } from 'vite-plus/test';
import { historyTab, pageTab, restoreTabs, tabInfo } from '../../../../resources/js/components/Panel/tabs';
import Index from '../../../../resources/js/pages/organization/assignments/Index';
import History from '../../../../resources/js/pages/organization/assignments/History';
import Organization from '../../../../resources/js/pages/organization/Index';

test('searches the roster and opens a distinct history for each employee', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const employee = { id: 7, name: 'ANA DÍAZ', active: true, document_number: '001', current_assignments: 0 };
    try {
        flushSync(() => root.render(<Organization totalCompanies={0} totalBrands={0} totalBranches={0} />));
        expect(container.textContent).toContain('Organigrama');
        expect(container.querySelector('a[href="/organizacion/organigrama"]')).toBeNull();
        expect(container.querySelector('a[href="/organizacion/asignaciones"]')?.textContent).toBe('Asignaciones');
        flushSync(() =>
            root.render(<Index employees={[employee, { ...employee, id: 8, name: 'LUIS', document_number: '222' }]} />),
        );
        const input = container.querySelector<HTMLInputElement>('input[type=search]')!;
        function search(value: string) {
            flushSync(() => {
                Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
                input.dispatchEvent(new Event('input', { bubbles: true }));
            });
        }
        search('diaz');
        expect(container.querySelectorAll('tbody tr')).toHaveLength(1);
        expect(container.querySelector('tbody a')?.getAttribute('href')).toBe('/organizacion/empleados/7/asignaciones');
        search('222');
        expect(container.querySelector('tbody a')?.getAttribute('href')).toBe('/organizacion/empleados/8/asignaciones');
        flushSync(() =>
            root.render(
                <History
                    employee={employee}
                    history={{ jobs: [], periods: [], movements: [], today: '2026-12-22' }}
                    catalog={{ positions: [], companies: [], branches: [], branch_areas: [], job_titles: [] }}
                />,
            ),
        );
        expect(container.textContent).toContain('ANA DÍAZ');
        const access = Array.from(container.querySelectorAll('nav button')).find(
            (b) => b.textContent === 'Acceso al sistema',
        ) as HTMLButtonElement;
        flushSync(() => access.click());
        expect(container.querySelectorAll('fieldset[disabled]')).toHaveLength(2);
        expect(container.querySelector('form')).toBeNull();
        expect(container.querySelector('input:not([disabled])')).toBeNull();
        expect(container.querySelector('header a')?.getAttribute('href')).toBe('/organizacion/asignaciones');
    } finally {
        root.unmount();
    }
});
test('restores employee histories independently of branch tabs', () => {
    const id = pageTab('organization/assignments/History', undefined, { id: 7 });
    expect(id).toBe(historyTab(7));
    expect(tabInfo(id).url).toBe('/organizacion/empleados/7/asignaciones');
    expect(restoreTabs([id, historyTab(8), historyTab(0), id], 'Dashboard')).toEqual(['Dashboard', id, historyTab(8)]);
});
test('opens validated position tabs independently', () => {
    const tab = pageTab('organization/positions/Show', undefined, undefined, { id: 12 });
    expect(tabInfo(tab).url).toBe('/organizacion/puestos/12');
    expect(restoreTabs([tab, 'organization/positions/Show:0'], 'Dashboard')).toEqual(['Dashboard', tab]);
});
