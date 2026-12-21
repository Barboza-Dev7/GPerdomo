import AccountMenu from './AccountMenu';
import Icon from '../UI/Icon';
import ModuleSearch from './ModuleSearch';
import type { TabControls } from './useTabs';

interface Props {
    userName: string;
    expanded: boolean;
    toggle: () => void;
    visit: TabControls['visit'];
}

export default function Header({ userName, expanded, toggle, visit }: Props) {
    return (
        <header className="gp-header relative z-30 md:pl-7 flex h-[var(--bar)] shrink-0 items-center gap-2 pr-3 pl-2 text-surface sm:gap-4 sm:pr-7">
            <button
                type="button"
                aria-controls="navigation"
                aria-expanded={expanded}
                aria-label="Menú principal"
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-surface/10 md:absolute md:-left-3.5 md:size-7"
                onClick={toggle}
            >
                <Icon name="menu" className="size-5 md:hidden" />
                <Icon name="chevron" className="hidden size-4 -rotate-90 md:block" />
            </button>
            <ModuleSearch visit={visit} />
            <details
                className="relative shrink-0"
                onBlur={(e) => {
                    e.currentTarget.open = false;
                }}
                onKeyDown={(e) => {
                    if (e.key === 'Escape') e.currentTarget.open = false;
                }}
            >
                <summary
                    aria-label="Notificaciones"
                    title="Notificaciones"
                    className="gp-glass grid aspect-square cursor-pointer list-none place-items-center rounded-full"
                >
                    <Icon name="bell" className="size-5 sm:size-6" />
                </summary>
                <div className="absolute right-0 top-full mt-3 w-52 rounded-xl bg-popover p-4 text-sm shadow-xl">
                    No hay notificaciones.
                </div>
            </details>
            <AccountMenu userName={userName} visit={visit} />
        </header>
    );
}
