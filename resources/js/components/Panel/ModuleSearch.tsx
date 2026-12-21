import { useEffect, useRef, useState } from 'react';
import Icon from '../UI/Icon';
import { modules, tabs, type Tab } from './tabs';
import type { TabControls } from './useTabs';

function searchText(text: string) {
    return text.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

export default function ModuleSearch({ visit }: Pick<TabControls, 'visit'>) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [query, setQuery] = useState('');
    const term = searchText(query);
    const results = modules.filter((id) => searchText(tabs[id].label).includes(term));

    useEffect(() => {
        function shortcut(event: KeyboardEvent) {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                dialog.current?.showModal();
            }
        }
        window.addEventListener('keydown', shortcut);
        return () => window.removeEventListener('keydown', shortcut);
    }, []);

    function open(id: Tab) {
        dialog.current?.close();
        visit(id);
    }

    return (
        <>
            <button
                type="button"
                aria-label="Buscar en el sistema"
                aria-haspopup="dialog"
                onClick={() => dialog.current?.showModal()}
                className="gp-glass ml-auto flex aspect-square shrink-0 cursor-pointer items-center justify-center gap-3 rounded-full text-sm sm:aspect-auto sm:w-[min(34vw,29rem)] sm:justify-start sm:px-4"
            >
                <Icon name="search" className="size-5 shrink-0" />
                <span className="hidden truncate sm:block">Buscar en el sistema</span>
                <kbd className="ml-auto hidden rounded-md border border-surface/20 px-1.5 py-0.5 text-xs text-primary-tint lg:block">
                    Ctrl K
                </kbd>
            </button>
            <dialog
                ref={dialog}
                aria-label="Buscar en el sistema"
                className="mx-auto mt-[15dvh] w-[min(32rem,92vw)] rounded-2xl bg-surface text-ink shadow-2xl backdrop:bg-dialog-overlay/60 backdrop:backdrop-blur-sm"
                onClose={() => setQuery('')}
                onClick={(e) => {
                    if (e.target === e.currentTarget) e.currentTarget.close();
                }}
            >
                <div className="flex items-center gap-3 border-b border-border px-5 py-4">
                    <Icon name="search" />
                    <input
                        aria-label="Buscar módulo"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && results[0]) {
                                e.preventDefault();
                                open(results[0]);
                            }
                        }}
                        placeholder="Buscar módulo…"
                        className="min-w-0 flex-1 outline-none"
                    />
                    <button
                        type="button"
                        aria-label="Cerrar búsqueda"
                        className="cursor-pointer p-1"
                        onClick={() => dialog.current?.close()}
                    >
                        <Icon name="close" />
                    </button>
                </div>
                <div className="p-2">
                    {results.map((id) => (
                        <button
                            className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-3 hover:bg-primary-soft hover:text-link"
                            type="button"
                            key={id}
                            onClick={() => open(id)}
                        >
                            <Icon name={tabs[id].icon} />
                            {tabs[id].label}
                        </button>
                    ))}
                    {!results.length && (
                        <p role="status" className="p-4 text-muted">
                            No se encontraron módulos.
                        </p>
                    )}
                </div>
            </dialog>
        </>
    );
}
