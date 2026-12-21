export default function StatusBadge({ active }: { active: boolean }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[0.93em] font-bold ${active ? 'bg-primary-tint text-link' : 'bg-background text-muted'}`}
        >
            <span className="size-[0.5em] rounded-full bg-current" />
            {active ? 'Activa' : 'Inactiva'}
        </span>
    );
}
