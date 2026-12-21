import { Form } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import Icon from '../UI/Icon';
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
        'block w-full cursor-pointer rounded-lg px-4 py-3 text-left font-medium hover:bg-primary-soft focus-visible:bg-surface/10 focus-visible:outline-primary-hover';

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
            className="group relative min-w-0 max-sm:shrink-0"
            onKeyDown={(event) => {
                if (event.key === 'Escape' && event.currentTarget.open) {
                    event.stopPropagation();
                    close();
                }
            }}
        >
            <summary
                aria-label={'Opciones de la cuenta de ' + userName}
                className="gp-glass flex cursor-pointer list-none items-center gap-2.5 rounded-full pr-2 pl-1 text-sm font-semibold sm:pr-3 sm:pl-1"
            >
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-linear-to-br from-surface to-primary-tint font-bold text-avatar">
                    {initials}
                </span>
                <span className="hidden max-w-48 truncate lg:block">{userName}</span>
                <Icon
                    name="chevron"
                    className="size-4 shrink-0 motion-safe:transition-transform group-open:rotate-180"
                />
            </summary>
            <div className="absolute top-full right-0 z-30 mt-2 w-48 rounded-xl border border-border bg-surface p-1.5 text-navy shadow-lg">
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
