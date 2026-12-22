export const tabs = {
    Dashboard: { label: 'Panel general', url: '/dashboard', icon: 'home' },
    'organization/Index': { label: 'Organización', url: '/organizacion', icon: 'organization' },
    'organization/companies/Index': {
        label: 'Empresas',
        url: '/organizacion/empresas',
        icon: 'building',
        internal: true,
    },
    'organization/brands/Index': {
        label: 'Marcas',
        url: '/organizacion/marcas',
        icon: 'tag',
        internal: true,
    },
    'organization/branches/Index': {
        label: 'Sedes',
        url: '/organizacion/sedes',
        icon: 'pin',
        internal: true,
    },
    'organization/areas/Index': {
        label: 'Áreas y departamentos',
        url: '/organizacion/areas-y-departamentos',
        icon: 'layers',
        internal: true,
    },
    'organization/jobtitles/Index': {
        label: 'Cargos',
        url: '/organizacion/cargos',
        icon: 'briefcase',
        internal: true,
    },
    'organization/positions/Index': {
        label: 'Puestos',
        url: '/organizacion/puestos',
        icon: 'hierarchy',
        internal: true,
    },
    'organization/employees/Index': {
        label: 'Empleados',
        url: '/organizacion/empleados',
        icon: 'team',
        internal: true,
    },
    'organization/assignments/Index': {
        label: 'Asignaciones',
        url: '/organizacion/asignaciones',
        icon: 'hierarchy',
        internal: true,
    },
    'organization/chart/Index': {
        label: 'Organigrama',
        url: '/organizacion/organigrama',
        icon: 'hierarchy',
        internal: true,
    },
    Profile: { label: 'Mi perfil', url: '/profile', icon: 'user', internal: true },
} as const;

type StaticTab = keyof typeof tabs;
type BranchTab = `organization/branches/Show:${number}`;
type HistoryTab = `organization/assignments/History:${number}`;
type PositionTab = `organization/positions/Show:${number}`;
export type Tab = PositionTab | StaticTab | BranchTab | HistoryTab;
export const modules = (Object.keys(tabs) as StaticTab[]).filter((id) => !('internal' in tabs[id]));

export function branchTab(id: number): BranchTab {
    return `organization/branches/Show:${id}`;
}

export function historyTab(id: number): HistoryTab {
    return `organization/assignments/History:${id}`;
}

export function positionTab(id: number): PositionTab {
    return `organization/positions/Show:${id}`;
}
function isPositionTab(id: string): id is PositionTab {
    return /^organization\/positions\/Show:[1-9]\d*$/.test(id);
}
export function pageTab(
    component: string,
    branch?: { id: number },
    employee?: { id: number },
    detail?: { id: number },
): Tab {
    if (component === 'organization/positions/Show' && detail) return positionTab(detail.id);
    if (component === 'organization/assignments/History' && employee) return historyTab(employee.id);
    if (component === 'organization/branches/Show' && branch) return branchTab(branch.id);
    return component as StaticTab;
}

function isBranchTab(id: string): id is BranchTab {
    return /^organization\/branches\/Show:[1-9]\d*$/.test(id);
}

function isHistoryTab(id: string): id is HistoryTab {
    return /^organization\/assignments\/History:[1-9]\d*$/.test(id);
}

export function tabInfo(id: Tab, labels: Record<string, string> = {}) {
    if (isPositionTab(id)) {
        const number = id.split(':')[1];
        return {
            label: labels[id] ?? 'Puesto ' + number,
            url: tabs['organization/positions/Index'].url + '/' + number,
            icon: 'hierarchy' as const,
        };
    }
    if (isHistoryTab(id)) {
        const employee = id.split(':')[1];
        return {
            label: labels[id] ?? 'Historial ' + employee,
            url: tabs['organization/employees/Index'].url + '/' + employee + '/asignaciones',
            icon: 'hierarchy' as const,
        };
    }
    if (!isBranchTab(id)) return tabs[id];
    const number = id.split(':')[1];
    return {
        label: labels[id] ?? `Sede ${number}`,
        url: `${tabs['organization/branches/Index'].url}/${number}`,
        icon: 'pin' as const,
    };
}

const previousKeys: Record<string, Tab> = {
    'organizacion/Index': 'organization/Index',
    'organizacion/empresas/Index': 'organization/companies/Index',
    'organizacion/marcas/Index': 'organization/brands/Index',
};
export function restoreTabs(saved: unknown, active: Tab): Tab[] {
    const previous = Array.isArray(saved)
        ? saved
              .map((id: unknown) => (typeof id === 'string' && Object.hasOwn(previousKeys, id) ? previousKeys[id] : id))
              .filter(
                  (id): id is Tab =>
                      typeof id === 'string' &&
                      (Object.hasOwn(tabs, id) || isBranchTab(id) || isHistoryTab(id) || isPositionTab(id)),
              )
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
