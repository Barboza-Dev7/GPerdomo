const paths = {
    phone: 'M6 3H4a2 2 0 0 0-2 2c0 9 8 17 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a16 16 0 0 1-7-7l2-2-2-5Z',
    calendar:
        'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M8 15h2m4 0h2',
    hash: 'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17',
    map: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15',
    chart: 'M5 20v-6m7 6V9m7 11V4',
    addBuilding: 'M2 21h13M5 21V3h9v18M9 21v-7M16 14h7m-3.5-3.5v7',
    download: 'M12 2v13m-6-6 6 6 6-6M3 15v6h18v-6',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    edit: 'm3 16 13-13a2.8 2.8 0 0 1 4 4L7 20l-5 1ZM14 5l4 4',
    info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.5',
    building: 'M3 21h18M6 21V4h9v17m0-12h4v12m-9 0v-7',
    tag: 'M3 3h8l10 10-8 8L3 11ZM9 7.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
    pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
    team: 'M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM6 21v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M5 5a3 3 0 0 0 0 5m14-5a3 3 0 0 1 0 5M2 21v-2a4 4 0 0 1 3-4m17 6v-2a4 4 0 0 0-3-4',
    layers: 'm2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
    briefcase: 'M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM8 7V4h8v3M3 13h18m-11 0v2h4v-2',
    hierarchy:
        'M14.5 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM12 7.5V13M5 16.5V13h14v3.5M7.5 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM21.5 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
    organization: 'M9 3h6v5H9zM12 8v4M5 16v-4h14v4M2 16h6v5H2zM16 16h6v5h-6z',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2 5.5 5 5',
    bell: 'M12 2v2m-7 7a7 7 0 0 1 14 0c0 4 2 5 2 7H3c0-2 2-3 2-7Zm5 10q2 2 4 0',
    home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
    user: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1',
    close: 'M6 6l12 12M6 18 18 6',
    plus: 'M5 12h14M12 5v14',
    chevron: 'm5 9 7 7 7-7',
    menu: 'M4 6h16M4 12h16M4 18h16',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
};

export default function Icon({ name, className = 'size-5' }: { name: keyof typeof paths; className?: string }) {
    return (
        <svg
            aria-hidden="true"
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d={paths[name]} />
        </svg>
    );
}
