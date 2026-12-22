import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { hasDraft, restoreTabs, tabs, type Tab } from './tabs';

function readTabs(key: string, active: Tab) {
    try {
        return restoreTabs(JSON.parse(sessionStorage.getItem(key) ?? '[]'), active);
    } catch {
        return restoreTabs([], active);
    }
}

export function useTabs(active: Tab, panelKey: string) {
    const key = 'gp:panel-tabs:' + panelKey;
    const [open, setOpen] = useState<Tab[]>(() => readTabs(key, active));
    const [pending, setPending] = useState<Tab | null>(null);
    const [failed, setFailed] = useState<Tab | null>(null);

    // Back, forward and direct Inertia links can revisit a closed page.
    if (!open.includes(active)) setOpen([...open, active]);

    useEffect(() => {
        try {
            sessionStorage.setItem(key, JSON.stringify(open));
        } catch {
            // The workspace still works when browser storage is disabled.
        }
    }, [key, open]);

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
        setPending(id);
        setFailed(null);
        function fail() {
            setFailed(id);
            return false;
        }
        router.get(
            tabs[id].url,
            {},
            {
                replace: !!closing || id === active,
                preserveScroll: true,
                onNetworkError: fail,
                onHttpException: fail,
                onSuccess: (page) => {
                    if (closing && page.component === id) remove(closing);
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

    return { active, open, pending, failed, visit, retry, close };
}

export type TabControls = ReturnType<typeof useTabs>;
