// @vitest-environment happy-dom
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test } from 'vite-plus/test';
import Organization from '../../../../resources/js/pages/organization/Index';
import Positions from '../../../../resources/js/pages/organization/positions/Index';

test('links to the empty positions page with creation enabled', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    try {
        flushSync(() => root.render(<Organization totalCompanies={0} totalBrands={0} totalBranches={0} />));
        expect(container.querySelector('a[href="/organizacion/puestos"]')?.textContent).toBe('Puestos');

        flushSync(() =>
            root.render(
                <Positions
                    catalog={{ positions: [], companies: [], branches: [], job_titles: [], branch_areas: [] }}
                />,
            ),
        );
        const create = container.querySelector<HTMLButtonElement>('header button');
        expect(create?.textContent).toContain('Nuevo puesto');
        expect(create?.disabled).toBe(false);
        expect(container.querySelectorAll('dl dd')).toHaveLength(4);
        expect(container.querySelectorAll('fieldset[disabled] select')).toHaveLength(6);
        expect(container.querySelectorAll('thead th')).toHaveLength(7);
        expect(container.querySelector('tbody')?.textContent).toContain('Aún no hay puestos registrados.');
    } finally {
        root.unmount();
    }
});
