import { cloneElement, type ReactElement, useState } from 'react';
import { PanelActive } from './usePanelEntry';
import ErrorBoundary from '../UI/ErrorBoundary';
import { tabInfo, type Tab } from './tabs';

interface RetryProps {
    retry: (id: Tab) => void;
    pending: Tab | null;
}

interface Props extends RetryProps {
    active: Tab;
    open: Tab[];
    children: ReactElement;
}

function Panel({ id, page, retry, pending }: RetryProps & { id: Tab; page?: ReactElement }) {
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
            {content && (
                <ErrorBoundary
                    title={tabInfo(id).label}
                    resetKey={content}
                    pending={!!pending}
                    onRetry={() => retry(id)}
                >
                    <PanelActive value={!!page}>{cloneElement(content, { key: id })}</PanelActive>
                </ErrorBoundary>
            )}
        </section>
    );
}

export default function Workspace({ active, open, children, retry, pending }: Props) {
    return (
        <main className="min-h-0 flex-1 bg-background">
            {open.map((id) => (
                <Panel retry={retry} pending={pending} key={id} id={id} page={id === active ? children : undefined} />
            ))}
        </main>
    );
}
