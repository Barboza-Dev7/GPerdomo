import { useId, useState } from 'react';
import catalog from '../../../data/colombia.json';
import Icon from '../UI/Icon';
import { FieldLabel, FieldError, fieldStyle } from './TextField';

const departments: Record<string, string[]> = catalog;
function normalize(value: string) {
    return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

interface ComboProps {
    label: string;
    options: string[];
    value: string;
    error?: string;
    onSelect: (value: string) => void;
}

function Combo({ label, options, value, error, onSelect }: ComboProps) {
    const id = useId();
    const [query, setQuery] = useState<string | null>(null);
    const [index, setIndex] = useState(0);
    const open = query !== null;
    const matches = options.filter((option) => normalize(option).includes(normalize(query ?? '')));
    function search(text: string) {
        setQuery(text);
        setIndex(0);
    }
    function choose(option: string) {
        onSelect(option);
        setQuery(null);
    }
    return (
        <div className="relative">
            <label htmlFor={id}>
                <FieldLabel label={label} required />
            </label>
            <div className="relative">
                <input
                    id={id}
                    role="combobox"
                    autoComplete="off"
                    aria-autocomplete="list"
                    aria-expanded={open}
                    aria-controls={id + '-list'}
                    aria-activedescendant={open && matches[index] ? id + '-' + index : undefined}
                    className={fieldStyle + ' pr-9 disabled:bg-primary-soft'}
                    required
                    disabled={!options.length}
                    placeholder={options.length ? 'Escribe para buscar' : 'Primero elige departamento'}
                    value={query ?? value}
                    aria-invalid={!!error}
                    onFocus={() => search('')}
                    onClick={() => {
                        if (!open) search('');
                    }}
                    onChange={(e) => search(e.target.value)}
                    onBlur={() => setQuery(null)}
                    onKeyDown={(e) => {
                        if (e.key === 'Escape' && open) {
                            e.preventDefault();
                            e.stopPropagation();
                            setQuery(null);
                        }
                        if (e.key === 'Enter' && open) {
                            e.preventDefault();
                            if (matches[index]) choose(matches[index]);
                        }
                        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                            e.preventDefault();
                            if (!open) {
                                search('');
                                return;
                            }
                            const next = Math.max(
                                0,
                                Math.min(matches.length - 1, index + (e.key === 'ArrowDown' ? 1 : -1)),
                            );
                            setIndex(next);
                            document.getElementById(id + '-' + next)?.scrollIntoView({ block: 'nearest' });
                        }
                    }}
                />
                <Icon
                    name="chevron"
                    className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
                />
            </div>
            {open && (
                <ul
                    role="listbox"
                    id={id + '-list'}
                    aria-label={label}
                    className="absolute z-20 mt-1 max-h-44 w-full overflow-y-auto rounded-xl border border-border bg-surface p-1 font-normal shadow-lg"
                >
                    {matches.map((option, i) => (
                        <li
                            role="option"
                            aria-selected={i === index}
                            id={id + '-' + i}
                            key={option}
                            className={
                                'cursor-pointer rounded-lg px-3 py-2 hover:bg-primary-soft ' +
                                (index === i ? 'bg-primary-tint text-link' : '')
                            }
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => choose(option)}
                        >
                            {option}
                        </li>
                    ))}
                    {!matches.length && <li className="p-3 text-muted">Sin coincidencias</li>}
                </ul>
            )}
            <FieldError error={error} />
        </div>
    );
}

interface Props {
    department: string;
    city: string;
    errors: { department?: string; city?: string };
    onChange: (department: string, city: string) => void;
}
export default function LocationSelect({ department, city, errors, onChange }: Props) {
    return (
        <>
            <Combo
                label="Departamento"
                value={department}
                options={Object.keys(departments)}
                error={errors.department}
                onSelect={(next) => onChange(next, next === department ? city : '')}
            />
            <Combo
                key={department}
                label="Ciudad"
                value={city}
                options={departments[department] ?? []}
                error={errors.city}
                onSelect={(next) => onChange(department, next)}
            />
        </>
    );
}
