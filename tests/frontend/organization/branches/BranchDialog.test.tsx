// @vitest-environment happy-dom
import { router } from '@inertiajs/react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vite-plus/test';
import BranchDialog from '../../../../resources/js/pages/organization/branches/BranchDialog';

test('loads the selected branch, undoes photo removal and submits to its update route', () => {
    const request = vi.spyOn(router, 'put').mockImplementation(() => {});
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    const branch = {
        id: 7,
        company_id: 2,
        name: 'CENTRO',
        department: 'MAGDALENA',
        city: 'CIÉNAGA',
        address: 'CALLE 1',
        phone: null,
        active: false,
        photo_url: '/organizacion/sedes/7/foto',
    };
    const companies = [{ id: 2, name: 'EMPRESA' }];
    const click = (label: string) =>
        flushSync(() =>
            Array.from(container.querySelectorAll('button'))
                .find((button) => button.textContent === label)!
                .click(),
        );
    try {
        flushSync(() => root.render(<BranchDialog companies={companies} branch={branch} />));
        expect(container.querySelector('h2')?.textContent).toBe('Editar sede');
        expect(container.querySelector('select')?.value).toBe('2');
        expect(container.querySelector<HTMLInputElement>('input[name=name]')?.value).toBe('CENTRO');
        expect(
            Array.from(container.querySelectorAll<HTMLInputElement>('input[role=combobox]'), (field) => field.value),
        ).toEqual(['MAGDALENA', 'CIÉNAGA']);
        click('Quitar foto');
        expect(container.querySelector('img')).toBeNull();
        click('Deshacer');
        expect(container.querySelector('img')?.getAttribute('src')).toBe(branch.photo_url);
        flushSync(() =>
            container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
        );
        expect(request).toHaveBeenCalledWith(
            '/organizacion/sedes/7',
            expect.objectContaining({ company_id: 2, active: false, phone: '', remove_photo: false, photo: null }),
            expect.anything(),
        );
    } finally {
        root.unmount();
        container.remove();
        request.mockRestore();
    }
});
