const paths = {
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
