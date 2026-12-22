// @vitest-environment happy-dom
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test } from 'vite-plus/test';
import Organization from '../../../../resources/js/pages/organization/Index';
import JobTitles from '../../../../resources/js/pages/organization/jobtitles/Index';

test('links to the empty job title catalog with creation and filters enabled', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    try {
        flushSync(() => root.render(<Organization totalCompanies={0} totalBrands={0} totalBranches={0} />));
        expect(container.querySelector('a[href="/organizacion/cargos"]')?.textContent).toBe('Cargos');

        flushSync(() => root.render(<JobTitles areas={[]} jobTitles={[]} />));
        const create = container.querySelector<HTMLButtonElement>('header button');
        expect(create?.textContent).toContain('Nuevo cargo');
        expect(create?.disabled).toBe(false);
        expect(container.querySelector('section form[role=search] select[aria-label="Área"]')).toBeTruthy();
        expect(container.querySelector('tbody')?.textContent).toContain('Aún no hay cargos registrados.');
    } finally {
        root.unmount();
    }
});
