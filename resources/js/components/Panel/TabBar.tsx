import type { KeyboardEvent } from 'react';
import Icon from '../UI/Icon';
import { modules, tabInfo, tabs, type Tab } from './tabs';
import type { TabControls } from './useTabs';

export default function TabBar({ active, open, labels, visit, close, pending }: TabControls) {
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
        <div className="relative flex min-h-[var(--tab-bar)] shrink-0 items-center gap-2 border-b border-primary-border/60 bg-linear-to-r from-tabs-start via-tabs-middle to-tabs-end pr-3 sm:pr-4">
            <div
                role="tablist"
                aria-label="Pestañas del panel"
                className="flex min-w-0 flex-1 gap-2 overflow-x-auto px-3 py-0.5 sm:px-4 [scrollbar-width:thin]"
            >
                {open.map((id) => (
                    <div
                        key={id}
                        role="presentation"
                        className={`flex h-[var(--tab-height)] w-36 shrink-0 items-center overflow-hidden rounded-lg border border-surface/75 shadow-tab sm:w-43 ${id === active ? 'border-b-primary-active bg-linear-to-br from-surface to-primary-tint text-link inset-shadow-tab-active' : 'bg-surface/40 text-primary-deep hover:bg-surface/80'}`}
                    >
                        <button
                            type="button"
                            role="tab"
                            title={tabInfo(id, labels).label}
                            id={'tab-' + id}
                            aria-selected={id === active}
                            aria-controls={'panel-' + id}
                            tabIndex={id === active ? 0 : -1}
                            onClick={() => visit(id)}
                            onKeyDown={(e) => navigate(e, id)}
                            className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg pl-4 pr-1 text-[13px] font-semibold focus-visible:-outline-offset-2"
                        >
                            <Icon name={tabInfo(id, labels).icon} className="size-[19px] shrink-0" />
                            <span className="truncate">{tabInfo(id, labels).label}</span>
                        </button>
                        {id !== 'Dashboard' && (
                            <button
                                type="button"
                                className="mr-1 grid aspect-square h-full cursor-pointer place-items-center rounded-md hover:bg-primary-tint"
                                aria-label={'Cerrar ' + tabInfo(id, labels).label}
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
                    className="grid size-8 cursor-pointer list-none place-items-center rounded-full border border-surface/80 bg-surface/45 text-primary-deep shadow-tab hover:bg-surface hover:text-primary-active"
                >
                    <Icon name="plus" />
                </summary>
                <div className="absolute top-full right-0 z-20 mt-1 w-52 rounded-xl border border-border bg-surface p-1.5 shadow-xl">
                    {modules.map((id) => (
                        <button
                            key={id}
                            type="button"
                            className="flex w-full cursor-pointer items-center gap-3 rounded-lg p-3 text-sm hover:bg-primary-soft"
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
                <span role="status" className="ml-auto text-xs text-link">
                    Cargando…
                </span>
            )}
        </div>
    );
}
