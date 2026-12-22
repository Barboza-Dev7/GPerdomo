// @vitest-environment happy-dom
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test } from 'vite-plus/test';
import BranchGeneral from '../../../../resources/js/pages/organization/branches/BranchGeneral';
import BranchTabs from '../../../../resources/js/pages/organization/branches/BranchTabs';
import { branchTab, pageTab, restoreTabs, tabInfo } from '../../../../resources/js/components/Panel/tabs';

test('restores distinct branch tabs without duplicating a reopened branch', () => {
    const first = branchTab(2);
    const second = pageTab('organization/branches/Show', { id: 8 });
    const open = restoreTabs([first, second, 'organization/branches/Show:invalid', first], second);
    expect(open.join(',')).toBe('Dashboard,organization/branches/Show:2,organization/branches/Show:8');
    expect(tabInfo(first).url).toBe('/organizacion/sedes/2');
    expect(tabInfo(second, { [second]: 'CENTRO' }).label).toBe('CENTRO');
});

test('renders branch data, missing photo, logo and the staff link', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const branch = {
        id: 8,
        name: 'CENTRO',
        company_id: 2,
        active: false,
        phone: null,
        department: 'MAGDALENA',
        city: 'SANTA MARTA',
        address: 'CALLE 1',
    };
    const company = { legal_name: 'GRUPO SAS', trade_name: null, nit: '123', logo_url: '/logo' };
    try {
        flushSync(() =>
            root.render(
                <>
                    <BranchTabs url="/organizacion/sedes/8" configuring={false} />
                    <BranchGeneral branch={branch} company={company} createdAt="2026-12-22T15:00:00Z" />
                </>,
            ),
        );
        expect(container.querySelector('[aria-current]')?.textContent).toBe('General');
        expect(container.querySelector('a[href="/organizacion/sedes/8?personal=true"]')?.textContent).toBe('Personal');
        expect(container.querySelectorAll('dd').length).toBe(8);
        expect(container.textContent).toContain('Inactiva');
        expect(container.textContent).toContain('Sin foto registrada');
        expect(container.textContent).toContain('SANTA MARTA');
        expect(container.textContent).toContain('diciembre');
        expect(container.querySelector('img')?.getAttribute('src')).toBe('/logo');
        flushSync(() =>
            root.render(
                <BranchGeneral branch={{ ...branch, photo_url: '/foto' }} company={company} createdAt={null} />,
            ),
        );
        expect(container.querySelector('img')?.getAttribute('src')).toBe('/foto');
    } finally {
        root.unmount();
    }
});
