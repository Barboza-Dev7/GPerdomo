export default function TableFooter({
    visible,
    total,
    singular,
    plural,
}: {
    visible: number;
    total: number;
    singular: string;
    plural: string;
}) {
    return (
        <p aria-live="polite" className="mt-auto pt-[1.2em] text-[0.85em] text-muted">
            {visible ? `Mostrando 1 – ${visible} de ${total} ${total === 1 ? singular : plural}` : `0 ${plural}`}
        </p>
    );
}
