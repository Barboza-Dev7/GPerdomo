import Icon from '../UI/Icon';
export default function EditButton({ name, onClick }: { name: string; onClick: () => void }) {
    return (
        <button
            type="button"
            aria-label={`Editar ${name}`}
            onClick={onClick}
            className="flex cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-2 py-1 text-[0.86em] hover:border-primary-border hover:bg-primary-soft hover:text-link"
        >
            <Icon name="edit" className="size-[1em]" /> Editar
        </button>
    );
}
