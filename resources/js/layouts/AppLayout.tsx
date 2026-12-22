import { Head, usePage } from '@inertiajs/react';
import { useState, type ReactElement } from 'react';
import Header from '../components/Panel/Header';
import Sidebar from '../components/Panel/Sidebar';
import TabBar from '../components/Panel/TabBar';
import Workspace from '../components/Panel/Workspace';
import { tabs, type Tab } from '../components/Panel/tabs';
import { useTabs } from '../components/Panel/useTabs';

interface Props {
    children: ReactElement;
}

export default function AppLayout({ children }: Props) {
    const {
        component,
        props: { userName, panelKey },
    } = usePage<{ userName: string; panelKey: string }>();
    return (
        <Panel key={panelKey} active={component as Tab} userName={userName} panelKey={panelKey}>
            {children}
        </Panel>
    );
}

function Panel({ children, active, userName, panelKey }: Props & { active: Tab; userName: string; panelKey: string }) {
    const controls = useTabs(active, panelKey);
    const [expanded, setExpanded] = useState(false);
    const toggle = () => setExpanded(!expanded);

    return (
        <div
            lang="es"
            className="gp-panel flex h-dvh overflow-hidden text-navy"
            onKeyDown={(e) => {
                if (e.key === 'Escape') setExpanded(false);
            }}
        >
            <Head title={tabs[active].label + ' | Grupo Perdomo'} />
            <Sidebar active={active} visit={controls.visit} expanded={expanded} toggle={toggle} />
            <div className="flex min-w-0 flex-1 flex-col">
                <Header userName={userName} expanded={expanded} toggle={toggle} visit={controls.visit} />
                <TabBar {...controls} />
                {controls.failed && (
                    <p role="alert" className="bg-danger-soft p-3 text-center text-sm text-danger">
                        No se pudo abrir {tabs[controls.failed].label}.{' '}
                        <button
                            type="button"
                            className="cursor-pointer underline"
                            onClick={() => controls.failed && controls.retry(controls.failed)}
                        >
                            Reintentar
                        </button>
                    </p>
                )}
                <Workspace retry={controls.retry} pending={controls.pending} active={active} open={controls.open}>
                    {children}
                </Workspace>
            </div>
        </div>
    );
}
