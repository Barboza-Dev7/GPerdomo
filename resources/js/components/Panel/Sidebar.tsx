import Icon from './Icon';
import { modules, tabs } from './tabs';
import type { TabControls } from './useTabs';

interface Props extends Pick<TabControls, 'active' | 'visit'> {
    expanded: boolean;
    toggle: () => void;
}

export default function Sidebar({ active, visit, expanded, toggle }: Props) {
    return (
        <div className="shrink-0 md:w-20">
            {expanded && (
                <button
                    type="button"
                    aria-label="Cerrar navegación"
                    onClick={toggle}
                    className="fixed inset-0 z-30 bg-slate-950/40 md:hidden"
                />
            )}
            <nav
                id="navigation"
                aria-label="Navegación principal"
                className={`fixed inset-y-0 left-0 z-40 flex flex-col overflow-x-hidden overflow-y-auto bg-[#0f2035] p-3 text-white motion-safe:transition-[width] ${expanded ? 'w-60 shadow-xl' : 'hidden md:flex md:w-20'}`}
            >
                <button
                    type="button"
                    onClick={toggle}
                    aria-expanded={expanded}
                    aria-label={expanded ? 'Contraer menú' : 'Expandir menú'}
                    className="mb-7 grid size-14 cursor-pointer place-items-center rounded-xl text-blue-100 hover:bg-white/10"
                >
                    <Icon name={expanded ? 'close' : 'menu'} className="size-6" />
                </button>
                {modules.map((id) => (
                    <button
                        key={id}
                        type="button"
                        title={tabs[id].label}
                        aria-label={tabs[id].label}
                        aria-current={active === id ? 'page' : undefined}
                        className={`mb-2 flex h-14 cursor-pointer items-center gap-3 rounded-xl px-4 text-sm font-medium ${active === id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/10'}`}
                        onClick={() => {
                            if (expanded && window.matchMedia('(width < 48rem)').matches) toggle();
                            visit(id);
                        }}
                    >
                        <Icon name={tabs[id].icon} className="size-6 shrink-0" />
                        {expanded && <span className="whitespace-nowrap">{tabs[id].label}</span>}
                    </button>
                ))}
            </nav>
        </div>
    );
}
