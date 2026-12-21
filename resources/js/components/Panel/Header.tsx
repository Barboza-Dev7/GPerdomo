import Logo from '../Logo';
import AccountMenu from './AccountMenu';
import Icon from './Icon';
import type { TabControls } from './useTabs';

interface Props {
    userName: string;
    expanded: boolean;
    toggle: () => void;
    visit: TabControls['visit'];
}

export default function Header({ userName, expanded, toggle, visit }: Props) {
    return (
        <header className="flex min-h-20 items-center gap-3 border-b border-slate-100 bg-white px-4 md:px-7">
            <button
                type="button"
                aria-controls="navigation"
                aria-expanded={expanded}
                aria-label="Menú principal"
                className="p-2 md:hidden"
                onClick={toggle}
            >
                <Icon name="menu" />
            </button>
            <button
                type="button"
                aria-label="Ir al panel general"
                className="flex shrink-0 cursor-pointer items-center gap-3 text-lg font-semibold tracking-tight"
                onClick={() => visit('Dashboard')}
            >
                <Logo className="w-14 text-[#123769]" />
                <span className="hidden sm:block">Grupo Perdomo</span>
            </button>
            <AccountMenu userName={userName} visit={visit} />
        </header>
    );
}
