// @vitest-environment happy-dom
import { router } from '@inertiajs/react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vite-plus/test';
import Sidebar from '../../resources/js/components/Panel/Sidebar';
import Workspace from '../../resources/js/components/Panel/Workspace';
import { useTabs } from '../../resources/js/components/Panel/useTabs';
import type { Tab } from '../../resources/js/components/Panel/tabs';
import type { ReactElement } from 'react';

test('keeps the parent module selected across organization tabs and details', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    function selected(active: Tab) {
        flushSync(() => root.render(<Sidebar active={active} visit={vi.fn()} expanded={false} toggle={vi.fn()} />));
        return Array.from(container.querySelectorAll('[aria-current]'), (button) => button.getAttribute('aria-label'));
    }
    try {
        expect(selected('organization/Index')).toEqual(['Organización']);
        expect(selected('organization/companies/Index')).toEqual(['Organización']);
        expect(selected('organization/branches/Show:5')).toEqual(['Organización']);
        expect(selected('organization/positions/Show:8')).toEqual(['Organización']);
        expect(selected('organization/assignments/History:2')).toEqual(['Organización']);
        expect(selected('Dashboard')).toEqual(['Panel general']);
        expect(selected('Profile')).toEqual([]);
    } finally {
        root.unmount();
    }
});

function BrokenPage(): never {
    throw new Error('Test render error');
}

function Panel({ active, children }: { active: Tab; children: ReactElement }) {
    const controls = useTabs(active, 'workspace-test');
    return <Workspace {...controls}>{children}</Workspace>;
}

test('isolates a broken tab, retries its URL and keeps the other tab mounted', () => {
    const request = vi.spyOn(router, 'get').mockImplementation(() => {});
    const container = document.createElement('div');
    const root = createRoot(container, { onCaughtError: () => {} });
    const branches = 'organization/branches/Index';
    function show(active: Tab, page: ReactElement) {
        flushSync(() => root.render(<Panel active={active}>{page}</Panel>));
    }
    try {
        show('Dashboard', <input />);
        const draft = container.querySelector('input')!;
        draft.value = 'Borrador';
        show(branches, <BrokenPage />);
        expect(container.querySelector('[role=alert]')?.textContent).toContain('No se pudo mostrar Sedes');
        expect(draft.closest('section')?.hidden).toBe(true);
        flushSync(() => container.querySelector('button')!.click());
        expect(request).toHaveBeenCalledTimes(1);
        expect(request).toHaveBeenCalledWith('/organizacion/sedes', {}, expect.objectContaining({ replace: true }));
        show(branches, <p>Listado de sedes</p>);
        expect(container.querySelector('[role=alert]')).toBeNull();
        expect(container.textContent).toContain('Listado de sedes');
        show('Dashboard', <input />);
        expect(container.querySelector('input')?.value).toBe('Borrador');
    } finally {
        root.unmount();
        request.mockRestore();
        sessionStorage.removeItem('gp:panel-tabs:workspace-test');
    }
});
