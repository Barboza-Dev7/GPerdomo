import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { hasDraft, pageTab, restoreTabs, tabInfo, type Tab } from './tabs';

function readTabs(key: string, active: Tab) {
    try {
        return restoreTabs(JSON.parse(sessionStorage.getItem(key) ?? '[]'), active);
    } catch {
        return restoreTabs([], active);
    }
}

export function useTabs(active: Tab, panelKey: string, tabLabel?: string) {
    const key = 'gp:panel-tabs:' + panelKey;
    const [open, setOpen] = useState<Tab[]>(() => readTabs(key, active));
    const [labels, setLabels] = useState<Record<string, string>>(() => {
        try {
            const saved = JSON.parse(sessionStorage.getItem(key + ':labels') ?? '{}');
            return Object.fromEntries(
                open.filter((id) => typeof saved?.[id] === 'string').map((id) => [id, saved[id]]),
            );
        } catch {
            return {};
        }
    });
    if (tabLabel && labels[active] !== tabLabel) setLabels({ ...labels, [active]: tabLabel });
    const [pending, setPending] = useState<Tab | null>(null);
    const [failed, setFailed] = useState<Tab | null>(null);

    // Back, forward and direct Inertia links can revisit a closed page.
    if (!open.includes(active)) setOpen([...open, active]);

    useEffect(() => {
        try {
            sessionStorage.setItem(key, JSON.stringify(open));
            sessionStorage.setItem(key + ':labels', JSON.stringify(labels, open));
        } catch {
            // The workspace still works when browser storage is disabled.
        }
    }, [key, open, labels]);

    useEffect(() => {
        const selected = document.getElementById('tab-' + active);
        selected?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, [active]);

    function remove(id: Tab) {
        setOpen((current) => current.filter((tab) => tab !== id));
    }

    function visit(id: Tab, closing?: Tab) {
        if (id !== active) load(id, closing);
    }

    function retry(id: Tab) {
        load(id);
    }

    function load(id: Tab, closing?: Tab) {
        if (pending) return;
        setFailed(null);
        function fail() {
            setFailed(id);
            return false;
        }
        router.get(
            tabInfo(id).url,
            {},
            {
                onStart: () => setPending(id),
                replace: !!closing || id === active,
                preserveScroll: true,
                onNetworkError: fail,
                onHttpException: fail,
                onSuccess: (page) => {
                    if (
                        closing &&
                        pageTab(
                            page.component,
                            page.props.branch as { id: number } | undefined,
                            page.props.employee as { id: number } | undefined,
                            page.props.detail as { id: number } | undefined,
                        ) === id
                    )
                        remove(closing);
                    requestAnimationFrame(() => document.getElementById('tab-' + id)?.focus());
                },
                onFinish: () => setPending(null),
            },
        );
    }

    function close(id: Tab) {
        if (id === 'Dashboard' || pending) return;
        if (hasDraft(id) && !window.confirm('Esta pestaña tiene cambios sin guardar. ¿Quieres cerrarla?')) return;
        if (id === active) {
            visit(open[open.indexOf(id) - 1] ?? 'Dashboard', id);
        } else {
            remove(id);
            document.getElementById('tab-' + active)?.focus();
        }
    }

    return { active, open, labels, pending, failed, visit, retry, close };
}

export type TabControls = ReturnType<typeof useTabs>;
