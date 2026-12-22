import { createContext, useContext, useState } from 'react';

export const PanelActive = createContext(true);

// Reapply an explicit deep link once on return, without resetting a retained page
// while it is hidden or when Inertia sends fresh props after a form submission.
export function usePanelEntry(target: string) {
    const active = useContext(PanelActive);
    const [entry, setEntry] = useState({ active, target, key: 0 });
    if (entry.active !== active || entry.target !== target) {
        const reset = active && (entry.target !== target || (!entry.active && !!target));
        setEntry({ active, target, key: entry.key + Number(reset) });
    }
    return entry.key;
}
