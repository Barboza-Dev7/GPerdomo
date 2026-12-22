import { Head, usePage } from '@inertiajs/react';
import { useState, type ReactElement } from 'react';
import Header from '../components/Panel/Header';
import Sidebar from '../components/Panel/Sidebar';
import TabBar from '../components/Panel/TabBar';
import Workspace from '../components/Panel/Workspace';
import { pageTab, tabInfo, type Tab } from '../components/Panel/tabs';
import { useTabs } from '../components/Panel/useTabs';

interface Props {
    children: ReactElement;
}

export default function AppLayout({ children }: Props) {
    const {
        component,
        props: { userName, panelKey, branch, employee, detail },
    } = usePage<{
        userName: string;
        panelKey: string;
        branch?: { id: number; name: string };
        detail?: { id: number; name: string };
        employee?: { id: number; name: string };
    }>();
    return (
        <Panel
            key={panelKey}
            active={pageTab(component, branch, employee, detail)}
            tabLabel={
                component === 'organization/positions/Show'
                    ? detail?.name
                    : component === 'organization/assignments/History' && employee
                      ? 'Empleado · ' + employee.name
                      : component === 'organization/branches/Show'
                        ? branch?.name
                        : undefined
            }
            userName={userName}
            panelKey={panelKey}
        >
            {children}
        </Panel>
    );
}

interface PanelProps extends Props {
    active: Tab;
    tabLabel?: string;
    userName: string;
    panelKey: string;
}

function Panel({ children, active, tabLabel, userName, panelKey }: PanelProps) {
    const controls = useTabs(active, panelKey, tabLabel);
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
            <Head title={tabInfo(active, controls.labels).label + ' | Grupo Perdomo'} />
            <Sidebar active={active} visit={controls.visit} expanded={expanded} toggle={toggle} />
            <div className="flex min-w-0 flex-1 flex-col">
                <Header userName={userName} expanded={expanded} toggle={toggle} visit={controls.visit} />
                <TabBar {...controls} />
                {controls.failed && (
                    <p role="alert" className="bg-danger-soft p-3 text-center text-sm text-danger">
                        No se pudo abrir {tabInfo(controls.failed, controls.labels).label}.{' '}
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
