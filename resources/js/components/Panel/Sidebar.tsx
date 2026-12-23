import Logo from '../Logo';
import Icon from '../UI/Icon';
import { modules, tabInfo, tabs } from './tabs';
import type { TabControls } from './useTabs';

interface Props extends Pick<TabControls, 'active' | 'visit'> {
    expanded: boolean;
    toggle: () => void;
}

export default function Sidebar({ active, visit, expanded, toggle }: Props) {
    const activeUrl = tabInfo(active).url;
    const activeModule = modules.find((id) => active === id || activeUrl.startsWith(tabs[id].url + '/'));

    return (
        <div className="shrink-0 md:w-[var(--rail)]">
            {expanded && (
                <button
                    type="button"
                    aria-label="Cerrar navegación"
                    onClick={toggle}
                    className="fixed inset-0 z-30 bg-overlay/40 md:hidden"
                />
            )}
            <nav
                id="navigation"
                data-expanded={expanded}
                aria-label="Navegación principal"
                className={`gp-rail fixed inset-y-0 left-0 flex flex-col overflow-x-hidden overflow-y-auto text-surface motion-safe:transition-[width] ${expanded ? 'z-40 w-[var(--rail-open)] shadow-2xl' : 'z-20 hidden md:flex md:w-[var(--rail)]'}`}
            >
                <button
                    type="button"
                    onClick={toggle}
                    aria-expanded={expanded}
                    aria-label={expanded ? 'Contraer menú' : 'Expandir menú'}
                    className="-mx-[var(--rail-padding)] mb-[var(--workspace-padding)] flex h-[var(--bar)] shrink-0 cursor-pointer items-center gap-3 border-b border-surface/10 px-[var(--rail-padding)] text-left"
                >
                    <Logo className="gp-mark shrink-0" />
                    {expanded && (
                        <>
                            <span className="shrink-0 border-l border-surface/30 pl-3 text-2xl leading-none tracking-tight">
                                Grupo
                                <strong className="block">Perdomo</strong>
                            </span>
                            <Icon name="chevron" className="ml-auto size-4 shrink-0 rotate-90" />
                        </>
                    )}
                </button>
                {modules.map((id) => (
                    <button
                        key={id}
                        type="button"
                        title={tabs[id].label}
                        aria-label={tabs[id].label}
                        aria-current={activeModule === id ? 'page' : undefined}
                        className="gp-nav-item mb-2 flex h-12 px-3.5 shrink-0 cursor-pointer items-center gap-4 rounded-xl text-sm font-semibold text-primary-tint hover:bg-surface/10"
                        onClick={() => {
                            if (expanded && window.matchMedia('(width < 48rem)').matches) toggle();
                            visit(id);
                        }}
                    >
                        <Icon name={tabs[id].icon} className="size-5 shrink-0" />
                        {expanded && <span className="whitespace-nowrap">{tabs[id].label}</span>}
                    </button>
                ))}
            </nav>
        </div>
    );
}
