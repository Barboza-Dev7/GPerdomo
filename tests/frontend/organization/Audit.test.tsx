/// <reference types="node" />
// @vitest-environment happy-dom
import { router } from '@inertiajs/react';
import Workspace from '../../../resources/js/components/Panel/Workspace';
import { useTabs } from '../../../resources/js/components/Panel/useTabs';
import { positionTab, historyTab } from '../../../resources/js/components/Panel/tabs';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vite-plus/test';
import { writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import Panel from '../../../resources/js/pages/organization/Index';
import Companies from '../../../resources/js/pages/organization/companies/Index';
import Brands from '../../../resources/js/pages/organization/brands/Index';
import Branches from '../../../resources/js/pages/organization/branches/Index';
import Branch from '../../../resources/js/pages/organization/branches/Show';
import Areas from '../../../resources/js/pages/organization/areas/Index';
import Titles from '../../../resources/js/pages/organization/jobtitles/Index';
import Positions from '../../../resources/js/pages/organization/positions/Index';
import Position from '../../../resources/js/pages/organization/positions/Show';
import Employees from '../../../resources/js/pages/organization/employees/Index';
import Assignments from '../../../resources/js/pages/organization/assignments/Index';
import History from '../../../resources/js/pages/organization/assignments/History';
import Chart from '../../../resources/js/pages/organization/chart/Index';
const base = { id: 1, active: true, description: null };
const company = {
    ...base,
    name: 'SERVIMOTOS',
    legal_name: 'SERVIMOTOS',
    nit: '12345',
    trade_name: null,
    branch_count: 1,
    positions: 2,
    occupied: 1,
};
const branch = {
    ...base,
    name: 'SEDE NORTE',
    company_id: 1,
    address: 'CALLE 1',
    department: 'MAGDALENA',
    city: 'SANTA MARTA',
    phone: null,
};
const area = { ...base, name: 'POSVENTA', departments: [{ ...base, area_id: 1, name: 'TALLER' }] };
const title = { ...base, name: 'MECÁNICO', area_id: 1, department_id: 1, area: 'POSVENTA', department: 'TALLER' };
const today = '2026-12-22';
const employee = {
    ...base,
    name: 'ANA DÍAZ',
    document_number: '0001',
    current_assignments: 1,
    positions: [1],
    job_title: title.name,
    company: company.name,
    branch: branch.name,
    position: 'MECÁNICO 01',
    primary: true,
};
const employees = [
    employee,
    {
        ...employee,
        id: 2,
        name: 'LUIS LÓPEZ',
        document_number: '0002',
        positions: [],
        current_assignments: 0,
        position: null,
        job_title: null,
        company: null,
        branch: null,
        primary: false,
    },
];
const position = {
    ...base,
    name: employee.position,
    coverage: 'empresa' as const,
    company_id: 1,
    branch_id: 1,
    companies: [1],
    branches: [1],
    parent_id: null,
    job_title_id: 1,
    reservations: [{ start: today, end: '', name: employee.name, current: true }],
};
const catalog = {
    positions: [position, { ...position, id: 2, name: 'MECÁNICO 02', reservations: [] }],
    companies: [company],
    branches: [branch],
    branch_areas: [{ branch_id: 1, area_id: 1 }],
    job_titles: [title],
};
const nodes = [
    {
        id: 1,
        parent: 0,
        name: position.name,
        holder: employee.name,
        absent: false,
        acting: '',
        supervisor: '',
        supervisor_position: '',
    },
];
const history = {
    today,
    jobs: [{ id: 1, company: company.name, start: today, end: '', reason: '' }],
    movements: [],
    periods: [
        {
            id: 1,
            position: 1,
            title: title.name,
            start: today,
            end: '',
            primary: true,
            temporary: false,
            active: true,
            version: 'a',
            previous: 0,
        },
    ],
};
const detail = { branch, companies: [company], company, createdAt: null, settings: null };
const profile = { document_type: 'CC', first_names: 'ANA', last_names: 'DÍAZ', phone: null, email: null };
const staff = [
    {
        id: 1,
        employee: 1,
        name: employee.name,
        position: position.name,
        title: title.name,
        status: 'Plantilla',
        base: true,
        covered: true,
    },
    {
        id: 2,
        employee: 0,
        name: '',
        position: 'MECÁNICO 02',
        title: title.name,
        status: 'Vacante',
        base: true,
        covered: true,
    },
];

test('renders organization sections, navigates details and filters by scope and occupancy', () => {
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    const snapshots: string[] = [];
    function snapshot(name: string) {
        expect(container.querySelector('h1'), name).toBeTruthy();
        if (process.env.GP_AUDIT_DIR)
            snapshots.push('<article id="' + name + '">' + container.innerHTML + '</article>');
    }
    function click(label: string) {
        const b = Array.from(container.querySelectorAll('nav button')).find((b) => b.textContent === label);
        expect(b, label).toBeTruthy();
        flushSync(() => (b as HTMLButtonElement).click());
    }
    function search(value: string) {
        const field = container.querySelector<HTMLInputElement>('input[type="search"]')!;
        flushSync(() => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, value);
            field.dispatchEvent(new Event('input', { bubbles: true }));
            field.form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        });
    }
    function select(label: string, value: string) {
        const field = container.querySelector<HTMLSelectElement>('select[aria-label="' + label + '"]')!;
        flushSync(() => {
            field.value = value;
            field.dispatchEvent(new Event('change', { bubbles: true }));
        });
        expect(field.value).toBe(value);
    }
    try {
        const pages = [
            <Panel totalCompanies={1} totalBrands={1} totalBranches={1} totalEmployees={2} />,
            <Companies companies={[company]} summary={{ brands: 3, employees: 7 }} />,
            <Brands brands={[{ ...base, name: 'MARCA' }]} />,
            <Branches branches={[branch]} companies={[company]} />,
            <Branch {...detail} />,
            <Branch {...detail} settings={{ areas: [{ ...area, selected: true }], brands: [] }} />,
            <Branch {...detail} personal staff={staff} />,
            <Areas areas={[area]} />,
            <Titles areas={[area]} jobTitles={[title]} />,
            <Employees employees={employees} catalog={catalog} />,
            <Chart nodes={nodes} />,
        ];
        const names = [
            'panel',
            'empresas',
            'marcas',
            'sedes',
            'sede',
            'configuracion',
            'personal',
            'areas',
            'cargos',
            'empleados',
            'organigrama',
        ];
        pages.forEach((page, i) => {
            flushSync(() => root.render(page));
            snapshot(names[i]);
            if (names[i] === 'empresas') {
                expect(Array.from(container.querySelectorAll('dl dd'), (el) => el.textContent).slice(-2)).toEqual([
                    '3',
                    '7',
                ]);
            }
            if (names[i] === 'marcas' || names[i] === 'cargos') {
                const label = names[i] === 'marcas' ? 'MARCA' : title.name;
                search('inexistente');
                expect(container.querySelector('tbody')?.textContent).not.toContain(label);
                search(label.toLowerCase());
                expect(container.querySelector('tbody')?.textContent).toContain(label);
            }
            if (names[i] === 'empleados') {
                search('0002');
                expect(container.querySelector('tbody')?.textContent).toContain('LUIS');
                expect(container.querySelector('tbody')?.textContent).not.toContain('ANA');
            }
        });
        flushSync(() => root.render(<Positions catalog={catalog} employees={employees} />));
        snapshot('puestos');
        select('Estado', 'Vacante');
        expect(container.querySelector('tbody')?.textContent).toContain('MECÁNICO 02');
        expect(container.querySelector('tbody')?.textContent).not.toContain('MECÁNICO 01');
        flushSync(() =>
            root.render(
                <Position
                    detail={position}
                    catalog={catalog}
                    employees={employees}
                    nodes={nodes}
                    occupations={[
                        {
                            id: 1,
                            employee: 1,
                            name: employee.name,
                            start: today,
                            end: '',
                            status: 'Vigente',
                            main: true,
                            temporary: false,
                        },
                    ]}
                    events={[]}
                />,
            ),
        );
        for (const name of ['General', 'Ocupación', 'Jerarquía', 'Historial']) {
            click(name);
            snapshot('puesto-' + name);
        }
        flushSync(() => root.render(<Assignments employees={employees} catalog={catalog} />));
        snapshot('asignaciones');
        search('diaz');
        expect(container.querySelector('tbody')?.textContent).toContain('ANA');
        expect(container.querySelector('tbody')?.textContent).not.toContain('LUIS');
        search('');
        select('Sede', String(branch.id));
        expect(container.querySelectorAll('tbody tr')).toHaveLength(1);
        select('Sede', '');
        select('Asignaciones vigentes', 'unassigned');
        expect(container.querySelector('tbody')?.textContent).toContain('LUIS');
        flushSync(() =>
            root.render(<History history={history} catalog={catalog} profile={profile} employee={employee} />),
        );
        for (const name of ['General', 'Asignaciones laborales', 'Movimientos', 'Acceso al sistema']) {
            click(name);
            snapshot('perfil-' + name);
        }
        if (process.env.GP_AUDIT_DIR) {
            const assets = 'public/build/assets';
            const css = readdirSync(assets)
                .filter((n) => n.endsWith('.css'))
                .map((n) => readFileSync(join(assets, n), 'utf8'))
                .join('\n');
            writeFileSync(
                join(process.env.GP_AUDIT_DIR, 'views.html'),
                '<meta charset="utf-8"><style>' +
                    css +
                    ' article{padding:20px;overflow:auto;background:#f1f5f9}</style><body class="gp-panel">' +
                    snapshots.join('') +
                    '</body>',
            );
        }
    } finally {
        root.unmount();
        container.remove();
    }
});

test('a retained employee tab should honor a new assignment request', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const id = historyTab(employee.id);
    const common = { open: [id, 'Dashboard' as const], retry: () => {}, pending: null };
    const props = { employee, catalog, history, profile };
    try {
        flushSync(() =>
            root.render(
                <Workspace {...common} active={id}>
                    <History {...props} section="general" />
                </Workspace>,
            ),
        );
        expect(container.textContent).toContain('Información general');
        flushSync(() =>
            root.render(
                <Workspace {...common} active="Dashboard">
                    <div />
                </Workspace>,
            ),
        );
        flushSync(() =>
            root.render(
                <Workspace {...common} active={id}>
                    <History {...props} create position={2} />
                </Workspace>,
            ),
        );
        const modal = container.querySelector<HTMLDialogElement>('dialog[open]')!;
        expect(modal).toBeTruthy();
        expect(modal.querySelector<HTMLSelectElement>('select[name="position"]')?.value).toBe('2');
        flushSync(() =>
            root.render(
                <Workspace {...common} active={id}>
                    <History {...props} create position={2} />
                </Workspace>,
            ),
        );
        expect(container.querySelector('dialog[open]')).toBe(modal);
        flushSync(() =>
            root.render(
                <Workspace {...common} active="Dashboard">
                    <div />
                </Workspace>,
            ),
        );
        flushSync(() =>
            root.render(
                <Workspace {...common} active={id}>
                    <History {...props} create position={2} />
                </Workspace>,
            ),
        );
        expect(container.querySelector('dialog[open]')).not.toBe(modal);
        expect(container.querySelector<HTMLSelectElement>('dialog[open] select[name="position"]')?.value).toBe('2');
    } finally {
        root.unmount();
    }
});

test('changing company on retained position and assignment lists should apply the new scope', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    try {
        const props = { catalog: { ...catalog, companies: [company, { ...company, id: 2, name: 'MOTOCAR' }] } };
        flushSync(() => root.render(<Positions {...props} company={1} />));
        flushSync(() => root.render(<Positions {...props} company={2} />));
        expect(container.querySelector<HTMLSelectElement>('select[aria-label="Empresa"]')?.value).toBe('2');
        flushSync(() => root.render(<Assignments {...props} employees={employees} company={1} />));
        flushSync(() => root.render(<Assignments {...props} employees={employees} company={2} />));
        expect(container.querySelector<HTMLSelectElement>('select[aria-label="Empresa"]')?.value).toBe('2');
    } finally {
        root.unmount();
    }
});

test('closing the active tab should restore a position detail and remove the closed tab', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const key = 'audit-navigation';
    const pos = positionTab(1);
    const active = 'organization/employees/Index';
    sessionStorage.setItem('gp:panel-tabs:' + key, JSON.stringify([pos, active]));
    const request = vi.spyOn(router, 'get').mockImplementation(() => {});
    function Toolbar({ closed }: { closed: boolean }) {
        const tabs = useTabs(closed ? pos : active, key);
        return <button onClick={() => tabs.close(active)}>{tabs.open.join(',')}</button>;
    }
    try {
        flushSync(() => root.render(<Toolbar closed={false} />));
        flushSync(() => container.querySelector('button')!.click());
        const options = request.mock.calls[0][2];
        flushSync(() => {
            root.render(<Toolbar closed />);
            options?.onSuccess?.({ component: 'organization/positions/Show', props: { detail: { id: 1 } } } as never);
        });
        expect(container.textContent).not.toContain(active);
    } finally {
        root.unmount();
        request.mockRestore();
        sessionStorage.removeItem('gp:panel-tabs:' + key);
    }
});
