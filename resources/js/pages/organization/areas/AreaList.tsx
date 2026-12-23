import Icon from '../../../components/UI/Icon';
import type { Area } from './types';

interface Props {
    areas: Area[];
    selectedId?: number;
    onSelect: (id: number) => void;
    query: string;
    onSearch: (text: string) => void;
}

export default function AreaList({ areas, selectedId, onSelect, query, onSearch }: Props) {
    return (
        <section className="min-w-0 rounded-[1em] border border-border/60 bg-surface p-[1.3em] shadow-[0_3px_8px] shadow-navy/8">
            <h2 className="text-[1.5em] leading-tight font-extrabold tracking-tight">Áreas</h2>
            <form
                role="search"
                className="mt-[1em] flex gap-2 text-[0.9em]"
                onSubmit={(event) => {
                    event.preventDefault();
                    if (areas.length) onSelect(areas[0].id);
                }}
            >
                <label className="flex h-[2.8em] min-w-0 flex-1 items-center gap-2 rounded-[0.75em] border border-border px-[0.8em] focus-within:border-focus">
                    <Icon name="search" className="size-[1.2em] shrink-0" />
                    <input
                        type="search"
                        aria-label="Buscar área"
                        placeholder="Buscar área..."
                        className="min-w-0 flex-1 placeholder:text-muted"
                        value={query}
                        onChange={(event) => onSearch(event.target.value)}
                    />
                </label>
                <button
                    type="submit"
                    className="cursor-pointer rounded-[0.75em] border border-border px-[0.8em] hover:bg-primary-soft"
                >
                    Buscar
                </button>
            </form>
            <ul className="mt-[1em] space-y-1">
                {areas.map(({ id, name, departments }) => (
                    <li key={id}>
                        <button
                            onClick={() => onSelect(id)}
                            type="button"
                            aria-current={id === selectedId}
                            className="flex w-full cursor-pointer items-center gap-[0.75em] rounded-lg border-l-[3px] border-transparent p-[0.8em] text-left hover:bg-primary-soft aria-[current=true]:border-primary aria-[current=true]:bg-primary-tint aria-[current=true]:text-link"
                        >
                            <Icon name="layers" className="size-[1.3em] shrink-0 text-primary" />
                            <span className="min-w-0 wrap-anywhere">
                                <strong className="block">{name}</strong>
                                <span className="text-[0.9em] text-muted">
                                    {departments.length} {departments.length === 1 ? 'departamento' : 'departamentos'}
                                </span>
                            </span>
                            <Icon name="chevron" className="ml-auto size-[1em] shrink-0 -rotate-90 text-muted" />
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
