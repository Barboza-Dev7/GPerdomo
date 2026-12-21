export const tabs = {
    Dashboard: { label: 'Panel general', url: '/dashboard', icon: 'home' },
    'organizacion/Index': { label: 'Organización', url: '/organizacion', icon: 'organization' },
    'organizacion/empresas/Index': {
        label: 'Empresas',
        url: '/organizacion/empresas',
        icon: 'building',
        internal: true,
    },
    Profile: { label: 'Mi perfil', url: '/profile', icon: 'user', internal: true },
} as const;

export type Tab = keyof typeof tabs;
export const modules = (Object.keys(tabs) as Tab[]).filter((id) => !('internal' in tabs[id]));

export function restoreTabs(saved: unknown, active: Tab): Tab[] {
    const previous = Array.isArray(saved)
        ? saved.filter((id): id is Tab => typeof id === 'string' && Object.hasOwn(tabs, id))
        : [];
    return [...new Set<Tab>(['Dashboard', ...previous, active])];
}

export function hasDraft(id: Tab) {
    const fields = document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
        `#panel-${CSS.escape(id)} form[data-panel-draft] :is(input:not([type=hidden]), textarea, select)`,
    );
    return Array.from(fields).some((field) => {
        if (field instanceof HTMLSelectElement) {
            return Array.from(field.options).some((option) => option.selected !== option.defaultSelected);
        }
        if (field instanceof HTMLInputElement && ['checkbox', 'radio'].includes(field.type)) {
            return field.checked !== field.defaultChecked;
        }
        return field.value !== field.defaultValue;
    });
}
