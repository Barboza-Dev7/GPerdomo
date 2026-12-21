import type { KeyboardEvent } from 'react';
import Icon from './Icon';
import { modules, tabs, type Tab } from './tabs';
import type { TabControls } from './useTabs';

export default function TabBar({ active, open, visit, close, pending }: TabControls) {
    function navigate(event: KeyboardEvent, id: Tab) {
        const index = open.indexOf(id);
        const target = {
            ArrowLeft: open[(index + open.length - 1) % open.length],
            ArrowRight: open[(index + 1) % open.length],
            Home: open[0],
            End: open.at(-1),
        }[event.key];
        if (event.key === 'Delete') close(id);
        if (target) {
            event.preventDefault();
            document.getElementById('tab-' + target)?.focus();
        }
    }

    return (
        <div className="relative flex items-center gap-2 border-b border-slate-200 bg-white px-3 sm:px-6">
            <div role="tablist" aria-label="Pestañas del panel" className="flex min-w-0 gap-1 overflow-x-auto py-1">
                {open.map((id) => (
                    <div
                        key={id}
                        role="presentation"
                        className={`flex shrink-0 items-center rounded-lg border-b-2 ${id === active ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-transparent text-slate-600 hover:bg-slate-50'}`}
                    >
                        <button
                            type="button"
                            role="tab"
                            id={'tab-' + id}
                            aria-selected={id === active}
                            aria-controls={'panel-' + id}
                            tabIndex={id === active ? 0 : -1}
                            onClick={() => visit(id)}
                            onKeyDown={(e) => navigate(e, id)}
                            className="flex h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-semibold focus-visible:-outline-offset-2"
                        >
                            <Icon name={tabs[id].icon} className="size-4" />
                            {tabs[id].label}
                        </button>
                        {id !== 'Dashboard' && (
                            <button
                                type="button"
                                className="mr-1 grid size-8 cursor-pointer place-items-center rounded-md hover:bg-blue-100"
                                aria-label={'Cerrar ' + tabs[id].label}
                                onClick={() => close(id)}
                            >
                                <Icon name="close" className="size-4" />
                            </button>
                        )}
                    </div>
                ))}
            </div>
            <details
                className="relative shrink-0"
                onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
                }}
                onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                        e.currentTarget.open = false;
                        e.currentTarget.querySelector('summary')?.focus();
                    }
                }}
            >
                <summary
                    aria-label="Abrir pestaña"
                    title="Abrir pestaña"
                    className="grid size-9 cursor-pointer list-none place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
                >
                    <Icon name="plus" />
                </summary>
                <div className="absolute top-full right-0 z-20 mt-1 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                    {modules.map((id) => (
                        <button
                            key={id}
                            type="button"
                            className="flex w-full cursor-pointer items-center gap-3 rounded-lg p-3 text-sm hover:bg-blue-50"
                            onClick={(e) => {
                                e.currentTarget.closest('details')?.removeAttribute('open');
                                visit(id);
                            }}
                        >
                            <Icon name={tabs[id].icon} />
                            {tabs[id].label}
                        </button>
                    ))}
                </div>
            </details>
            {pending && (
                <span role="status" className="ml-auto text-xs text-blue-700">
                    Cargando…
                </span>
            )}
        </div>
    );
}
