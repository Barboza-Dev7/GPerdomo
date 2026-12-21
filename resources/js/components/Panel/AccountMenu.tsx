import { Form } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import Icon from './Icon';
import type { TabControls } from './useTabs';

interface Props {
    userName: string;
    visit: TabControls['visit'];
}

export default function AccountMenu({ userName, visit }: Props) {
    const menu = useRef<HTMLDetailsElement>(null);
    const initials = userName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join('')
        .toUpperCase();
    const option =
        'block w-full cursor-pointer rounded-lg px-4 py-3 text-left font-medium hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-white';

    useEffect(() => {
        function dismiss(event: Event) {
            const element = menu.current;
            if (element?.open && event.target instanceof Node && !element.contains(event.target)) {
                element.open = false;
            }
        }
        document.addEventListener('pointerdown', dismiss);
        document.addEventListener('focusin', dismiss);
        return () => {
            document.removeEventListener('pointerdown', dismiss);
            document.removeEventListener('focusin', dismiss);
        };
    }, []);

    function close() {
        if (!menu.current) return;
        menu.current.open = false;
        menu.current.querySelector('summary')?.focus();
    }

    return (
        <details
            ref={menu}
            className="group relative ml-auto min-w-0"
            onKeyDown={(event) => {
                if (event.key === 'Escape' && event.currentTarget.open) {
                    event.stopPropagation();
                    close();
                }
            }}
        >
            <summary
                aria-label={'Opciones de la cuenta de ' + userName}
                className="flex cursor-pointer list-none items-center gap-2.5 rounded-full border border-blue-100 bg-white py-1.5 pr-3 pl-2 text-sm font-semibold shadow-sm hover:border-blue-300 group-open:ring-2 group-open:ring-blue-100"
            >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 font-bold text-blue-600">
                    {initials}
                </span>
                <span className="max-w-48 truncate">{userName}</span>
                <Icon
                    name="chevron"
                    className="size-4 shrink-0 motion-safe:transition-transform group-open:rotate-180"
                />
            </summary>
            <div className="absolute top-full right-0 z-30 mt-2 w-40 rounded-xl bg-[#1e3a5f] p-1.5 text-white shadow-xl">
                <button
                    type="button"
                    className={option}
                    onClick={() => {
                        close();
                        visit('Profile');
                    }}
                >
                    Mi perfil
                </button>
                <Form method="post" action="/logout">
                    {({ processing }) => (
                        <button type="submit" className={option} disabled={processing}>
                            {processing ? 'Cerrando…' : 'Cerrar sesión'}
                        </button>
                    )}
                </Form>
            </div>
        </details>
    );
}
