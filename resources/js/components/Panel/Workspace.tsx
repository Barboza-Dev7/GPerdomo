import { cloneElement, type ReactElement, useState } from 'react';
import type { Tab } from './tabs';

interface Props {
    active: Tab;
    open: Tab[];
    children: ReactElement;
}

function Panel({ id, page }: { id: Tab; page?: ReactElement }) {
    // Retain the last Inertia page while inactive. Its stable key keeps local React state intact.
    const [previous, setPrevious] = useState(page);
    if (page && page !== previous) setPrevious(page);
    const content = page ?? previous;

    return (
        <section
            id={'panel-' + id}
            role="tabpanel"
            aria-labelledby={'tab-' + id}
            hidden={!page}
            tabIndex={0}
            className="h-full overflow-auto p-[var(--workspace-padding)] focus-visible:-outline-offset-2"
        >
            {content && cloneElement(content, { key: id })}
        </section>
    );
}

export default function Workspace({ active, open, children }: Props) {
    return (
        <main className="min-h-0 flex-1 bg-background">
            {open.map((id) => (
                <Panel key={id} id={id} page={id === active ? children : undefined} />
            ))}
        </main>
    );
}
