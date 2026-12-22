import type { RefObject } from 'react';
import Icon from '../UI/Icon';
import Button from '../UI/Button';
interface Filters {
    input: RefObject<HTMLInputElement | null>;
    status: string;
    onStatus: (status: string) => void;
    onSearch: (query: string) => void;
}
interface Props {
    resource: string;
    onCreate?: () => void;
    filters?: Filters;
}
const control = 'h-[2.8em] rounded-[0.75em] border border-border bg-surface px-[0.8em]';
export default function TableToolbar({ resource, onCreate, filters }: Props) {
    return (
        <form
            role="search"
            className="mb-[1.8em] flex h-[3em] items-center gap-[0.9em] text-[0.84em]"
            onSubmit={(e) => {
                e.preventDefault();
                filters?.onSearch(filters.input.current?.value.trim().toLocaleLowerCase('es') ?? '');
            }}
        >
            <Button
                variant="primary"
                className="flex h-full items-center gap-2 font-bold disabled:cursor-default!"
                disabled={!onCreate}
                onClick={onCreate}
            >
                <Icon name="plus" className="size-[1.2em]" /> Nueva {resource}
            </Button>
            <label
                className={`${control} flex h-[2.8em] min-w-0 flex-1 items-center gap-[0.7em] focus-within:border-focus`}
            >
                <Icon name="search" className="size-[1.25em] shrink-0" />
                <input
                    ref={filters?.input}
                    disabled={!filters}
                    type="search"
                    aria-label={`Buscar ${resource}`}
                    placeholder={`Buscar ${resource}...`}
                    className="min-w-0 flex-1 placeholder:text-muted"
                    onChange={(e) => {
                        if (!e.target.value) filters?.onSearch('');
                    }}
                />
            </label>
            {filters ? (
                <select
                    aria-label="Estado"
                    value={filters.status}
                    onChange={(e) => filters.onStatus(e.target.value)}
                    className={`${control} cursor-pointer`}
                >
                    <option value="">Estado</option>
                    <option value="active">Activa</option>
                    <option value="inactive">Inactiva</option>
                </select>
            ) : (
                <button disabled type="button" className={control}>
                    Estado
                </button>
            )}
            <button
                type="submit"
                disabled={!filters}
                className={`${control} enabled:cursor-pointer enabled:hover:border-primary-border enabled:hover:bg-primary-soft`}
            >
                Buscar
            </button>
        </form>
    );
}
