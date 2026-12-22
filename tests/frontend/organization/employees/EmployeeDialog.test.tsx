// @vitest-environment happy-dom
import { router } from '@inertiajs/react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vite-plus/test';
import EmployeeDialog from '../../../../resources/js/pages/organization/employees/EmployeeDialog';

test('offers a square crop and submits normalized names and email without requiring a photo', () => {
    const request = vi.spyOn(router, 'post').mockImplementation(() => {});
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    function input(name: string, value: string) {
        const field = container.querySelector<HTMLInputElement>('input[name=' + name + ']')!;
        flushSync(() => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, value);
            field.dispatchEvent(new Event('input', { bubbles: true }));
        });
        return field;
    }
    try {
        flushSync(() => root.render(<EmployeeDialog />));
        expect(container.textContent).toContain('1:1');
        expect(container.querySelector<HTMLInputElement>('input[type=file]')?.accept).toBe(
            'image/jpeg,image/png,image/webp',
        );
        input('document_number', '00123');
        expect(input('first_names', 'lucía  maría').value).toBe('LUCÍA  MARÍA');
        input('last_names', 'pérez');
        input('email', 'ANA@EXAMPLE.COM');
        flushSync(() =>
            container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
        );
        expect(request).toHaveBeenCalledWith(
            '/organizacion/empleados',
            {
                document_type: 'CC',
                document_number: '00123',
                first_names: 'LUCÍA MARÍA',
                last_names: 'PÉREZ',
                phone: '',
                email: 'ana@example.com',
                active: true,
                remove_photo: false,
                photo: null,
            },
            expect.anything(),
        );
    } finally {
        root.unmount();
        container.remove();
        request.mockRestore();
    }
});

test('edits prefilled fields and can undo photo removal before saving', () => {
    const request = vi.spyOn(router, 'put').mockImplementation(() => {});
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    const employee = {
        id: 7,
        first_names: 'ANA',
        last_names: 'DÍAZ',
        document_type: 'CC',
        document_number: '001',
        phone: null,
        email: 'ana@example.com',
        active: false,
        has_photo: true,
    };
    const click = (text: string) =>
        flushSync(() =>
            Array.from(container.querySelectorAll('button'))
                .find((b) => b.textContent === text)!
                .click(),
        );
    try {
        flushSync(() => root.render(<EmployeeDialog employee={employee} />));
        expect(container.querySelector('h2')?.textContent).toBe('Editar empleado');
        expect(container.querySelector<HTMLInputElement>('[role=switch]')?.checked).toBe(false);
        const field = container.querySelector<HTMLInputElement>('input[name=first_names]')!;
        expect(field.value).toBe('ANA');
        flushSync(() => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, 'ana  maría');
            field.dispatchEvent(new Event('input', { bubbles: true }));
        });
        click('Quitar foto');
        expect(container.querySelector('img')).toBeNull();
        click('Deshacer');
        expect(container.querySelector('img')?.getAttribute('src')).toBe('/organizacion/empleados/7/foto');
        click('Quitar foto');
        flushSync(() =>
            container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
        );
        expect(request).toHaveBeenCalledWith(
            '/organizacion/empleados/7',
            expect.objectContaining({
                document_number: '001',
                first_names: 'ANA MARÍA',
                remove_photo: true,
                active: false,
            }),
            expect.anything(),
        );
    } finally {
        root.unmount();
        container.remove();
        request.mockRestore();
    }
});
