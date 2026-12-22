export const panel = 'rounded-2xl border border-border/60 bg-surface p-6 shadow-md shadow-navy/8';
export function DetailSections({
    sections,
    current,
    select,
}: {
    sections: string[];
    current: string;
    select: (section: string) => void;
}) {
    return (
        <nav className="flex gap-1 overflow-x-auto border-b border-border" aria-label="Secciones de la ficha">
            {sections.map((s) => (
                <button
                    key={s}
                    type="button"
                    aria-current={current === s ? 'page' : undefined}
                    onClick={() => select(s)}
                    className={
                        'shrink-0 rounded-t-xl border-b-[3px] px-5 py-3 text-sm font-semibold ' +
                        (current === s
                            ? 'border-primary bg-primary-tint text-link'
                            : 'border-transparent hover:bg-primary-soft')
                    }
                >
                    {s}
                </button>
            ))}
        </nav>
    );
}
export function Properties({ values }: { values: Record<string, string | number | null | undefined> }) {
    return (
        <dl className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Object.entries(values).map(([label, value]) => (
                <div key={label}>
                    <dt className="mb-1 text-sm text-muted">{label}</dt>
                    <dd className="font-semibold wrap-anywhere">{value ?? '—'}</dd>
                </div>
            ))}
        </dl>
    );
}
